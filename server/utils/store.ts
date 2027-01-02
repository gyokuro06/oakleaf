import { DatabaseSync } from 'node:sqlite'
import type {
  Level,
  Link,
  NewSource,
  ReadingMap,
  ReadingRecord,
  SourceKind,
} from '../../shared/types/reading'
import { SCHEMA } from './schema.ts'

/** 入力の誤り。メッセージはそのまま画面に出す */
export class InputError extends Error {}

const KINDS: SourceKind[] = ['物理本', 'Kindle', 'PDF', '記事']
const LEVELS: Level[] = ['focus', 'skim', 'skip']

function required(value: unknown, message: string): string {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) throw new InputError(message)
  return text
}

function optional(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function articleUrl(value: unknown): string {
  const text = required(value, 'URLを入れてください。')
  if (!/^https?:\/\//i.test(text) || !URL.canParse(text)) {
    throw new InputError('URLはhttp://かhttps://で始まる形で入れてください。')
  }
  return text
}

export type Store = ReturnType<typeof createStore>

/** データベースの読み書きはすべてここを通す */
export function createStore(path: string) {
  const db = new DatabaseSync(path)
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;')
  db.exec(SCHEMA)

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
         WHERE s.id = ? AND ps.purpose_id = ?`,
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

  function markRead(purpose: number, sectionId: number) {
    db.prepare(
      `INSERT INTO readings (purpose_id, section_id, read_at) VALUES (?, ?, ?)
       ON CONFLICT DO UPDATE SET read_at = excluded.read_at`,
    ).run(purpose, sectionId, now())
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
          `SELECT n.id, n.question_id, n.text, n.locator, s.heading, src.title
           FROM notes n
           JOIN questions q ON q.id = n.question_id
           JOIN sections s ON s.id = n.section_id
           JOIN sources src ON src.id = s.source_id
           WHERE q.purpose_id = ? ORDER BY n.id`,
        )
        .all(purpose.id)
      for (const n of notes) {
        questionById.get(Number(n.question_id))?.notes.push({
          id: Number(n.id),
          text: String(n.text),
          locator: String(n.locator),
          sourceTitle: String(n.title),
          heading: String(n.heading),
        })
      }

      const sources: ReadingMap['sources'] = db
        .prepare(
          `SELECT src.id, src.kind, src.title, src.url
           FROM sources src JOIN purpose_sources ps ON ps.source_id = src.id
           WHERE ps.purpose_id = ? ORDER BY ps.position`,
        )
        .all(purpose.id)
        .map((s) => ({
          id: Number(s.id),
          kind: s.kind as SourceKind,
          title: String(s.title),
          url: s.url === null ? null : String(s.url),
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
      for (const s of sections) {
        let link: Link | null = null
        if (s.role === 'base') link = { role: 'base' }
        if (s.role === 'question') link = { role: 'question', questionId: Number(s.question_id) }
        sourceById.get(Number(s.source_id))?.sections.push({
          id: Number(s.id),
          heading: String(s.heading),
          level: (s.level ?? null) as Level | null,
          link,
          readAt: s.read_at == null ? null : String(s.read_at),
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
      const url = isArticle ? articleUrl(input.url) : null
      // 記事は1本を1箇所として扱う
      const headings = isArticle
        ? ['記事全体']
        : (Array.isArray(input.headings) ? input.headings : []).map(optional).filter(Boolean)
      if (!headings.length) throw new InputError('目次を1行に1章で入れてください。')

      return transaction(() => {
        const sourceId = Number(
          db.prepare('INSERT INTO sources (kind, title, url) VALUES (?, ?, ?)').run(input.kind, title, url)
            .lastInsertRowid,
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

    /** 隣と入れ替える。端ではなにもしない */
    moveSource(sourceId: number, direction: unknown) {
      if (direction !== 'up' && direction !== 'down') throw new InputError('移動の向きが正しくありません。')
      const purpose = purposeId()
      transaction(() => {
        const order = db
          .prepare('SELECT source_id FROM purpose_sources WHERE purpose_id = ? ORDER BY position')
          .all(purpose)
          .map((r) => Number(r.source_id))
        const from = order.indexOf(sourceId)
        if (from < 0) throw new InputError('その本や記事は見つかりません。')
        const to = from + (direction === 'up' ? -1 : 1)
        if (to < 0 || to >= order.length) return
        order.splice(to, 0, ...order.splice(from, 1))
        const update = db.prepare(
          'UPDATE purpose_sources SET position = ? WHERE purpose_id = ? AND source_id = ?',
        )
        order.forEach((id, i) => update.run(i, purpose, id))
      })
    },

    setLevel(sectionId: number, level: unknown) {
      if (!LEVELS.includes(level as Level)) throw new InputError('濃淡を選んでください。')
      const purpose = purposeId()
      assertSection(purpose, sectionId)
      db.prepare(
        `INSERT INTO readings (purpose_id, section_id, level) VALUES (?, ?, ?)
         ON CONFLICT DO UPDATE SET level = excluded.level`,
      ).run(purpose, sectionId, level as Level)
    },

    setLink(sectionId: number, link: Link) {
      const purpose = purposeId()
      assertSection(purpose, sectionId)
      if (link?.role !== 'base' && link?.role !== 'question') {
        throw new InputError('何のために読むかを選んでください。')
      }
      const questionId = link.role === 'question' ? Number(link.questionId) : null
      if (questionId !== null) assertQuestion(purpose, questionId)
      db.prepare(
        `INSERT INTO readings (purpose_id, section_id, role, question_id) VALUES (?, ?, ?, ?)
         ON CONFLICT DO UPDATE SET role = excluded.role, question_id = excluded.question_id`,
      ).run(purpose, sectionId, link.role, questionId)
    },

    markRead(sectionId: number) {
      const purpose = purposeId()
      assertSection(purpose, sectionId)
      markRead(purpose, sectionId)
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
        markRead(purpose, sectionId)
      })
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
