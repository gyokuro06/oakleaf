import { DatabaseSync } from 'node:sqlite'
import type {
  EntryChange,
  EntryKind,
  Level,
  Link,
  NewSource,
  ReadingMap,
  ReadingRecord,
  Section,
  SourceKind,
} from '../../shared/types/reading'
import { MIGRATIONS } from './schema.ts'

/** 入力の誤り。メッセージはそのまま画面に出す */
export class InputError extends Error {}

const KINDS: SourceKind[] = ['物理本', 'Kindle', 'PDF', '記事']
const ENTRY_KINDS: EntryKind[] = ['memo', 'todo', 'material']
const LEVELS: Level[] = ['focus', 'skim', 'skip', 'later']

function required(value: unknown, message: string): string {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) throw new InputError(message)
  return text
}

function optional(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function webUrl(value: unknown): string {
  const text = required(value, 'URLを入れてください。')
  if (!/^https?:\/\//i.test(text) || !URL.canParse(text)) {
    throw new InputError('URLはhttp://かhttps://で始まる形で入れてください。')
  }
  return text
}

function idList(value: unknown): number[] {
  if (!Array.isArray(value) || !value.length || !value.every(Number.isInteger)) {
    throw new InputError('対象を選んでください。')
  }
  return [...new Set(value as number[])]
}

/** 古い版のデータベースを最新にする。中身があるときは、先に写しを残す */
function migrate(db: DatabaseSync, path: string) {
  const version = Number(db.prepare('PRAGMA user_version').get()!.user_version)
  if (version >= MIGRATIONS.length) return
  const existing = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table'").get()
  if (existing && path !== ':memory:') {
    const backup = `${path.replace(/\.db$/, '')}.before-v${MIGRATIONS.length}.${Date.now()}.db`
    db.prepare('VACUUM INTO ?').run(backup)
  }
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const sql of MIGRATIONS.slice(version)) db.exec(sql)
    db.exec(`PRAGMA user_version = ${MIGRATIONS.length}`)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export type Store = ReturnType<typeof createStore>

/** データベースの読み書きはすべてここを通す */
export function createStore(path: string) {
  const db = new DatabaseSync(path)
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;')
  migrate(db, path)

  const now = () => new Date().toISOString()

  function transaction<T>(work: () => T): T {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = work()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  // 画面で扱う目的は1つだけ。複数にするときは呼び出し側から渡す
  function currentPurpose(): { id: number; text: string } | null {
    const row = db.prepare('SELECT id, text FROM purposes ORDER BY id LIMIT 1').get()
    return row ? { id: Number(row.id), text: String(row.text) } : null
  }

  function purposeId(): number {
    const purpose = currentPurpose()
    if (!purpose) throw new InputError('先に目的を決めてください。')
    return purpose.id
  }

  function assertSection(purpose: number, sectionId: number) {
    const row = db
      .prepare(
        `SELECT 1 FROM sections s JOIN purpose_sources ps ON ps.source_id = s.source_id
         WHERE s.id = ? AND ps.purpose_id = ? AND ps.removed_at IS NULL`,
      )
      .get(sectionId, purpose)
    if (!row) throw new InputError('その章は見つかりません。')
  }

  function assertQuestion(purpose: number, questionId: number) {
    const row = db
      .prepare('SELECT 1 FROM questions WHERE id = ? AND purpose_id = ?')
      .get(questionId, purpose)
    if (!row) throw new InputError('その問いは見つかりません。')
  }

  function insertQuestion(purpose: number, text: string) {
    db.prepare('INSERT INTO questions (purpose_id, text, created_at) VALUES (?, ?, ?)').run(
      purpose,
      text,
      now(),
    )
  }

  function markRead(purpose: number, sectionId: number, readAt: string | null) {
    db.prepare(
      `INSERT INTO readings (purpose_id, section_id, read_at) VALUES (?, ?, ?)
       ON CONFLICT DO UPDATE SET read_at = excluded.read_at`,
    ).run(purpose, sectionId, readAt)
  }

  return {
    close: () => db.close(),

    getMap(): ReadingMap | null {
      const purpose = currentPurpose()
      if (!purpose) return null

      const questions: ReadingMap['questions'] = db
        .prepare('SELECT id, text, answerable FROM questions WHERE purpose_id = ? ORDER BY id')
        .all(purpose.id)
        .map((q) => ({
          id: Number(q.id),
          text: String(q.text),
          answerable: q.answerable === 1,
          notes: [],
        }))
      const questionById = new Map(questions.map((q) => [q.id, q]))

      const notes = db
        .prepare(
          `SELECT n.id, n.question_id, n.text, n.locator, s.heading, s.source_id, src.title
           FROM notes n
           JOIN questions q ON q.id = n.question_id
           JOIN sections s ON s.id = n.section_id
           JOIN sources src ON src.id = s.source_id
           JOIN purpose_sources ps ON ps.source_id = src.id AND ps.purpose_id = q.purpose_id
           WHERE q.purpose_id = ? AND ps.removed_at IS NULL ORDER BY n.id`,
        )
        .all(purpose.id)
      for (const n of notes) {
        questionById.get(Number(n.question_id))?.notes.push({
          id: Number(n.id),
          text: String(n.text),
          locator: String(n.locator),
          sourceId: Number(n.source_id),
          sourceTitle: String(n.title),
          heading: String(n.heading),
        })
      }

      const sources: ReadingMap['sources'] = db
        .prepare(
          `SELECT src.id, src.kind, src.title, src.url, src.thumbnail
           FROM sources src JOIN purpose_sources ps ON ps.source_id = src.id
           WHERE ps.purpose_id = ? AND ps.removed_at IS NULL ORDER BY ps.position`,
        )
        .all(purpose.id)
        .map((s) => ({
          id: Number(s.id),
          kind: s.kind as SourceKind,
          title: String(s.title),
          url: s.url === null ? null : String(s.url),
          thumbnail: s.thumbnail === null ? null : String(s.thumbnail),
          sections: [],
        }))
      const sourceById = new Map(sources.map((s) => [s.id, s]))

      const sections = db
        .prepare(
          `SELECT s.id, s.source_id, s.heading, r.level, r.role, r.question_id, r.read_at
           FROM sections s
           JOIN purpose_sources ps ON ps.source_id = s.source_id AND ps.purpose_id = ?1
           LEFT JOIN readings r ON r.section_id = s.id AND r.purpose_id = ?1
           ORDER BY s.source_id, s.position`,
        )
        .all(purpose.id)
      const sectionById = new Map<number, Section>()
      for (const s of sections) {
        let link: Link | null = null
        if (s.role === 'base') link = { role: 'base' }
        if (s.role === 'question') link = { role: 'question', questionId: Number(s.question_id) }
        const section: Section = {
          id: Number(s.id),
          heading: String(s.heading),
          level: (s.level ?? null) as Level | null,
          link,
          readAt: s.read_at == null ? null : String(s.read_at),
          entries: [],
        }
        sectionById.set(section.id, section)
        sourceById.get(Number(s.source_id))?.sections.push(section)
      }

      const entries = db
        .prepare(
          `SELECT id, section_id, kind, text, done_at FROM entries
           WHERE purpose_id = ? AND removed_at IS NULL ORDER BY id`,
        )
        .all(purpose.id)
      for (const e of entries) {
        sectionById.get(Number(e.section_id))?.entries.push({
          id: Number(e.id),
          kind: e.kind as EntryKind,
          text: String(e.text),
          done: e.done_at !== null,
        })
      }

      return { purpose, questions, sources }
    },

    setPurpose(text: unknown) {
      const value = required(text, '目的を入れてください。')
      const purpose = currentPurpose()
      if (purpose) db.prepare('UPDATE purposes SET text = ? WHERE id = ?').run(value, purpose.id)
      else db.prepare('INSERT INTO purposes (text, created_at) VALUES (?, ?)').run(value, now())
    },

    /** 読書順の最後に加え、新しい本や記事のidを返す */
    addSource(input: NewSource): number {
      const purpose = purposeId()
      if (!KINDS.includes(input.kind)) throw new InputError('種類を選んでください。')
      const title = required(input.title, 'タイトルを入れてください。')
      const isArticle = input.kind === '記事'
      const url = isArticle || optional(input.url) ? webUrl(input.url) : null
      const thumbnail = optional(input.thumbnail) ? webUrl(input.thumbnail) : null
      // 記事は1本を1箇所として扱う
      const headings = isArticle
        ? ['記事全体']
        : (Array.isArray(input.headings) ? input.headings : []).map(optional).filter(Boolean)
      if (!headings.length) throw new InputError('目次を1行に1章で入れてください。')

      return transaction(() => {
        const sourceId = Number(
          db.prepare('INSERT INTO sources (kind, title, url, thumbnail) VALUES (?, ?, ?, ?)')
            .run(input.kind, title, url, thumbnail).lastInsertRowid,
        )
        const insert = db.prepare('INSERT INTO sections (source_id, position, heading) VALUES (?, ?, ?)')
        headings.forEach((heading, i) => insert.run(sourceId, i, heading))
        db.prepare(
          `INSERT INTO purpose_sources (purpose_id, source_id, position)
           SELECT ?1, ?2, COALESCE(MAX(position) + 1, 0) FROM purpose_sources WHERE purpose_id = ?1`,
        ).run(purpose, sourceId)
        return sourceId
      })
    },

    /** 渡された本だけを、その並びに入れ替える。ほかの本の位置は変えない */
    reorderSources(ids: unknown) {
      const purpose = purposeId()
      const wanted = idList(ids)
      transaction(() => {
        const order = db
          .prepare('SELECT source_id FROM purpose_sources WHERE purpose_id = ? ORDER BY position')
          .all(purpose)
          .map((r) => Number(r.source_id))
        if (wanted.some((id) => !order.includes(id))) throw new InputError('その本や記事は見つかりません。')
        const queue = [...wanted]
        const update = db.prepare(
          'UPDATE purpose_sources SET position = ? WHERE purpose_id = ? AND source_id = ?',
        )
        order.forEach((id, i) => update.run(i, purpose, wanted.includes(id) ? queue.shift()! : id))
      })
    },

    /** 行は消さずに隠すだけなので、いつでも戻せる */
    setRemoved(sourceId: number, removed: boolean) {
      const { changes } = db
        .prepare('UPDATE purpose_sources SET removed_at = ? WHERE purpose_id = ? AND source_id = ?')
        .run(removed ? now() : null, purposeId(), sourceId)
      if (!changes) throw new InputError('その本や記事は見つかりません。')
    },

    setCover(sourceId: number, url: unknown, thumbnail: string) {
      const { changes } = db
        .prepare('UPDATE sources SET url = ?, thumbnail = ? WHERE id = ?')
        .run(webUrl(url), webUrl(thumbnail), sourceId)
      if (!changes) throw new InputError('その本や記事は見つかりません。')
    },

    /** nullを渡すと未定に戻す */
    setLevels(sectionIds: unknown, level: unknown) {
      if (level !== null && !LEVELS.includes(level as Level)) throw new InputError('濃淡を選んでください。')
      const purpose = purposeId()
      const ids = idList(sectionIds)
      transaction(() => {
        const upsert = db.prepare(
          `INSERT INTO readings (purpose_id, section_id, level) VALUES (?, ?, ?)
           ON CONFLICT DO UPDATE SET level = excluded.level`,
        )
        for (const id of ids) {
          assertSection(purpose, id)
          upsert.run(purpose, id, level as Level | null)
        }
      })
    },

    /** nullを渡すと紐づけを外す */
    setLink(sectionId: number, link: Link | null) {
      const purpose = purposeId()
      assertSection(purpose, sectionId)
      if (link !== null && link?.role !== 'base' && link?.role !== 'question') {
        throw new InputError('何のために読むかを選んでください。')
      }
      const questionId = link?.role === 'question' ? Number(link.questionId) : null
      if (questionId !== null) assertQuestion(purpose, questionId)
      db.prepare(
        `INSERT INTO readings (purpose_id, section_id, role, question_id) VALUES (?, ?, ?, ?)
         ON CONFLICT DO UPDATE SET role = excluded.role, question_id = excluded.question_id`,
      ).run(purpose, sectionId, link?.role ?? null, questionId)
    },

    setRead(sectionId: number, read: unknown) {
      const purpose = purposeId()
      assertSection(purpose, sectionId)
      markRead(purpose, sectionId, read === true ? now() : null)
    },

    /** 読了にし、紐づく問いへの一言と、新しく浮かんだ問いを残す */
    recordReading(sectionId: number, input: ReadingRecord) {
      const purpose = purposeId()
      assertSection(purpose, sectionId)
      const text = optional(input.text)
      const locator = optional(input.locator)
      const newQuestion = optional(input.newQuestion)

      transaction(() => {
        const row = db
          .prepare('SELECT question_id FROM readings WHERE purpose_id = ? AND section_id = ?')
          .get(purpose, sectionId)
        const questionId = row?.question_id == null ? null : Number(row.question_id)

        if ((text || locator) && questionId === null) {
          throw new InputError('一言を残すには、先に章を問いへ紐づけてください。')
        }
        if (locator && !text) throw new InputError('ページや位置は、一言と一緒に残してください。')
        if (questionId !== null) {
          if (text) {
            db.prepare(
              'INSERT INTO notes (question_id, section_id, text, locator, created_at) VALUES (?, ?, ?, ?, ?)',
            ).run(questionId, sectionId, text, locator, now())
          }
          if (typeof input.answerable === 'boolean') {
            db.prepare('UPDATE questions SET answerable = ? WHERE id = ?').run(
              input.answerable ? 1 : 0,
              questionId,
            )
          }
        }
        if (newQuestion) insertQuestion(purpose, newQuestion)
        markRead(purpose, sectionId, now())
      })
    },

    addEntry(sectionId: number, kind: unknown, text: unknown) {
      const purpose = purposeId()
      assertSection(purpose, sectionId)
      if (!ENTRY_KINDS.includes(kind as EntryKind)) throw new InputError('種類を選んでください。')
      db.prepare(
        'INSERT INTO entries (purpose_id, section_id, kind, text, created_at) VALUES (?, ?, ?, ?, ?)',
      ).run(purpose, sectionId, kind as EntryKind, required(text, '書き留める内容を入れてください。'), now())
    },

    /** 渡された項目だけ変える。削除は隠すだけなので、いつでも戻せる */
    changeEntry(entryId: number, change: EntryChange) {
      const purpose = purposeId()
      const row = db
        .prepare('SELECT text, done_at, removed_at FROM entries WHERE id = ? AND purpose_id = ?')
        .get(entryId, purpose)
      if (!row) throw new InputError('その書き留めは見つかりません。')
      const stamp = (flag: unknown, current: unknown) =>
        typeof flag === 'boolean' ? (flag ? now() : null) : (current as string | null)
      const text =
        change.text === undefined ? String(row.text) : required(change.text, '書き留める内容を入れてください。')
      db.prepare('UPDATE entries SET text = ?, done_at = ?, removed_at = ? WHERE id = ?').run(
        text,
        stamp(change.done, row.done_at),
        stamp(change.removed, row.removed_at),
        entryId,
      )
    },

    addQuestion(text: unknown) {
      insertQuestion(purposeId(), required(text, '問いを入れてください。'))
    },

    setAnswerable(questionId: number, answerable: unknown) {
      if (typeof answerable !== 'boolean') throw new InputError('答えられるかどうかを選んでください。')
      assertQuestion(purposeId(), questionId)
      db.prepare('UPDATE questions SET answerable = ? WHERE id = ?').run(answerable ? 1 : 0, questionId)
    },
  }
}
