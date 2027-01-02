import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { beforeEach, afterEach, test } from 'node:test'
import { MIGRATIONS } from '../server/utils/schema.ts'
import { createStore, InputError, type Store } from '../server/utils/store.ts'
import { asSource, splitLinks } from '../shared/utils/links.ts'
import { entriesOf, findNext, isFinished, narrowTo, plannedFor } from '../shared/utils/reading.ts'

let store: Store
beforeEach(() => {
  store = createStore(':memory:')
})
afterEach(() => store.close())

const map = () => store.getMap()!
const book = (title: string, headings = ['1章', '2章']) =>
  store.addSource({ kind: '物理本', title, headings })

test('目的を決めるまで地図はなく、本も足せない', () => {
  assert.equal(store.getMap(), null)
  assert.throws(() => book('本'), InputError)
  store.setPurpose(' 設計に参加する ')
  assert.equal(map().purpose.text, '設計に参加する')
})

test('目的を書き直しても、本や問いは残る', () => {
  store.setPurpose('前')
  book('本')
  store.setPurpose('後')
  assert.equal(map().purpose.text, '後')
  assert.equal(map().sources.length, 1)
})

test('本は目次の空行を除いて登録され、最初は濃淡が未定', () => {
  store.setPurpose('目的')
  book('本', ['1章', '  ', ' 2章 '])
  const sections = map().sources[0]!.sections
  assert.deepEqual(sections.map((s) => s.heading), ['1章', '2章'])
  assert.ok(sections.every((s) => s.level === null && s.link === null && s.readAt === null))
  assert.throws(() => book('目次なし', ['', ' ']), InputError)
})

test('記事は1箇所になり、http以外のURLは受け付けない', () => {
  store.setPurpose('目的')
  store.addSource({ kind: '記事', title: '記事', url: 'https://example.com/a' })
  assert.equal(map().sources[0]!.sections.length, 1)
  assert.throws(() => store.addSource({ kind: '記事', title: 'x', url: 'javascript:alert(1)' }), InputError)
  assert.equal(map().sources.length, 1)
})

test('読書順は渡した本だけが入れ替わり、ほかの位置は変わらない', () => {
  store.setPurpose('目的')
  const [a, b, c] = [book('A'), book('B'), book('C')]
  const titles = () => map().sources.map((s) => s.title).join('')
  store.reorderSources([c, a, b])
  assert.equal(titles(), 'CAB')
  store.reorderSources([b, c])
  assert.equal(titles(), 'BAC')
  assert.throws(() => store.reorderSources([a, 999]), InputError)
  assert.equal(titles(), 'BAC')
})

test('削除すると一言ごと隠れ、戻すと元の位置に全部戻る', () => {
  store.setPurpose('目的')
  const a = book('A')
  book('B')
  store.addQuestion('問い')
  const id = map().sources[0]!.sections[0]!.id
  store.setLink(id, { role: 'question', questionId: map().questions[0]!.id })
  store.recordReading(id, { text: '一言' })
  const before = map()
  store.setRemoved(a, true)
  assert.deepEqual(map().sources.map((s) => s.title), ['B'])
  assert.equal(map().questions[0]!.notes.length, 0)
  assert.throws(() => store.setRead(id, true), InputError)
  store.setRemoved(a, false)
  assert.deepEqual(map(), before)
})

test('濃淡はまとめて付けられ、未定に戻せる。1つでも誤りがあれば何も変えない', () => {
  store.setPurpose('目的')
  book('A', ['1', '2', '3'])
  const ids = map().sources[0]!.sections.map((s) => s.id)
  const levels = () => map().sources[0]!.sections.map((s) => s.level)
  store.setLevels(ids, 'later')
  assert.deepEqual(levels(), ['later', 'later', 'later'])
  assert.throws(() => store.setLevels([ids[0], 999], 'focus'), InputError)
  assert.deepEqual(levels(), ['later', 'later', 'later'])
  store.setLevels(ids.slice(1), null)
  assert.deepEqual(levels(), ['later', null, null])
  assert.equal(findNext(map()), null)
})

test('読む章を全部読み、判断の残りがなければ読み終わり', () => {
  store.setPurpose('目的')
  book('A', ['1', '2', '3'])
  const source = () => map().sources[0]!
  const [x, y, z] = source().sections.map((s) => s.id)
  store.setLevels([x, y], 'skip')
  store.setLevels([z], 'later')
  store.setLevels([x], 'skim')
  store.setRead(x!, true)
  assert.equal(isFinished(source()), false)
  store.setLevels([z], 'skip')
  assert.equal(isFinished(source()), true)
  store.setRead(x!, false)
  assert.equal(isFinished(source()), false)
})

test('最初の版のデータベースは、写しを残して中身ごと移行する', () => {
  const dir = mkdtempSync(join(tmpdir(), 'oakleaf-'))
  try {
    const path = join(dir, 'a.db')
    const old = new DatabaseSync(path)
    old.exec(MIGRATIONS[0]!)
    old.exec(`INSERT INTO purposes VALUES (1, '目的', 't');
      INSERT INTO questions VALUES (1, 1, '問い', 1, 't');
      INSERT INTO sources VALUES (1, '物理本', 'A', NULL);
      INSERT INTO sections VALUES (1, 1, 0, '1章');
      INSERT INTO purpose_sources VALUES (1, 1, 0);
      INSERT INTO readings VALUES (1, 1, 'focus', 'question', 1, 't');
      INSERT INTO notes VALUES (1, 1, 1, '一言', 'p.1', 't');`)
    old.close()
    const migrated = createStore(path)
    const result = migrated.getMap()!
    assert.deepEqual(result.sources[0]!.sections[0], {
      id: 1, heading: '1章', level: 'focus', link: { role: 'question', questionId: 1 }, readAt: 't', entries: [],
    })
    assert.equal(result.questions[0]!.notes[0]!.text, '一言')
    migrated.close()
    createStore(path).close()
    assert.equal(readdirSync(dir).filter((f) => f.includes('before-v')).length, 1)
  } finally {
    rmSync(dir, { recursive: true })
  }
})

test('濃淡と紐づけは別々に変えられ、互いを消さない', () => {
  store.setPurpose('目的')
  book('本')
  store.addQuestion('問い')
  const id = map().sources[0]!.sections[0]!.id
  const questionId = map().questions[0]!.id
  store.setLevels([id], 'focus')
  store.setLink(id, { role: 'question', questionId })
  store.setLevels([id], 'skim')
  store.setLevels([id], 'focus')
  const section = map().sources[0]!.sections[0]!
  assert.equal(section.level, 'focus')
  assert.deepEqual(section.link, { role: 'question', questionId })
  store.setLink(id, { role: 'base' })
  assert.deepEqual(map().sources[0]!.sections[0]!.link, { role: 'base' })
  assert.throws(() => store.setLink(id, { role: 'question', questionId: 999 }), InputError)
})

test('次に読むのは、読書順で最初の未読の重点か流す章', () => {
  store.setPurpose('目的')
  book('A')
  book('B')
  assert.equal(findNext(map()), null)
  const [a, b] = map().sources
  store.setLevels([a!.sections[0]!.id], 'skip')
  store.setLevels([a!.sections[1]!.id], 'skim')
  store.setLevels([b!.sections[0]!.id], 'focus')
  assert.equal(findNext(map())!.section.id, a!.sections[1]!.id)
  store.setRead(a!.sections[1]!.id, true)
  assert.equal(findNext(map())!.section.id, b!.sections[0]!.id)
})

test('記録すると、一言が参照付きで問いに残り、新しい問いも増える', () => {
  store.setPurpose('目的')
  book('本')
  store.addQuestion('問い')
  const id = map().sources[0]!.sections[0]!.id
  const questionId = map().questions[0]!.id
  store.setLevels([id], 'focus')
  store.setLink(id, { role: 'question', questionId })
  assert.equal(plannedFor(map(), questionId).length, 1)

  store.recordReading(id, { text: '一言', locator: 'p.42', answerable: true, newQuestion: '次の問い' })
  const question = map().questions[0]!
  assert.equal(question.answerable, true)
  assert.partialDeepStrictEqual(question.notes[0], {
    text: '一言', locator: 'p.42', sourceTitle: '本', heading: '1章',
  })
  assert.equal(map().questions[1]!.text, '次の問い')
  assert.ok(map().sources[0]!.sections[0]!.readAt)
  assert.equal(plannedFor(map(), questionId).length, 0)
})

test('土台の章は問いだけ残せる。失敗した記録は途中まで保存されない', () => {
  store.setPurpose('目的')
  book('本')
  const id = map().sources[0]!.sections[0]!.id
  store.setLevels([id], 'focus')
  store.setLink(id, { role: 'base' })
  assert.throws(() => store.recordReading(id, { text: '一言', newQuestion: '残らない' }), InputError)
  assert.equal(map().questions.length, 0)
  assert.equal(map().sources[0]!.sections[0]!.readAt, null)
  store.recordReading(id, { newQuestion: '浮かんだ問い' })
  assert.equal(map().questions[0]!.text, '浮かんだ問い')
})

test('開き直してもデータが残る', () => {
  const dir = mkdtempSync(join(tmpdir(), 'oakleaf-'))
  try {
    const first = createStore(join(dir, 'a.db'))
    first.setPurpose('残る目的')
    first.close()
    const second = createStore(join(dir, 'a.db'))
    assert.equal(second.getMap()!.purpose.text, '残る目的')
    second.close()
  } finally {
    rmSync(dir, { recursive: true })
  }
})

test('章に書き留めたものは種類ごとに集まり、直す・完了・削除ができる', () => {
  store.setPurpose('目的')
  book('A')
  const source = book('B')
  const [a, b] = map().sources.map((s) => s.sections[0]!.id)
  store.addEntry(b!, 'todo', 'Bのやること')
  store.addEntry(a!, 'todo', ' Aのやること ')
  store.addEntry(a!, 'memo', '1行目\n2行目')
  const todos = () => entriesOf(map(), 'todo').map((e) => e.entry)
  assert.deepEqual(todos().map((e) => e.text), ['Aのやること', 'Bのやること'])
  assert.equal(entriesOf(map(), 'memo')[0]!.entry.text, '1行目\n2行目')

  const { id } = todos()[0]!
  store.changeEntry(id, { done: true })
  store.changeEntry(id, { text: '直した' })
  assert.deepEqual(todos()[0], { id, kind: 'todo', text: '直した', done: true })
  const before = map()
  store.changeEntry(id, { removed: true })
  assert.equal(todos().length, 1)
  store.changeEntry(id, { removed: false })
  assert.deepEqual(map(), before)

  store.setRemoved(source, true)
  assert.equal(todos().length, 1)
  assert.throws(() => store.addEntry(b!, 'todo', '隠れた本'), InputError)
  assert.throws(() => store.addEntry(a!, 'todo', ' '), InputError)
  assert.throws(() => store.addEntry(a!, 'other', 'x'), InputError)
  assert.throws(() => store.changeEntry(id, { text: '' }), InputError)
})

test('書き留めた文からURLを見分け、題名と分けられる', () => {
  const urls = (text: string) => splitLinks(text).filter((p) => p.url).map((p) => p.text)
  assert.deepEqual(urls('資料（https://example.com/a?b=1#c）と https://example.org/x. を読む'), [
    'https://example.com/a?b=1#c',
    'https://example.org/x',
  ])
  assert.deepEqual(urls('javascript:alert(1)'), [])
  assert.equal(splitLinks('前 https://example.com 後').map((p) => p.text).join(''), '前 https://example.com 後')
  assert.deepEqual(asSource('SQL入門\nhttps://example.com/b\n2章で紹介'), {
    title: 'SQL入門', url: 'https://example.com/b',
  })
  assert.deepEqual(asSource('『SQLアンチパターン』'), { title: '『SQLアンチパターン』', url: '' })
})

test('1冊に絞ると、その本の問い・答え・書き留めだけになる', () => {
  store.setPurpose('目的')
  book('A')
  book('B')
  for (const text of ['両方で読む', 'Bだけ', 'まだ本がない']) store.addQuestion(text)
  const [both, onlyB] = map().questions.map((q) => q.id)
  const [a, b] = map().sources.map((s) => s.sections.map((c) => c.id))
  store.setLevels([a![0]!, b![0]!, b![1]!], 'focus')
  store.setLink(a![0]!, { role: 'question', questionId: both! })
  store.setLink(b![0]!, { role: 'question', questionId: both! })
  store.setLink(b![1]!, { role: 'question', questionId: onlyB! })
  store.recordReading(b![0]!, { text: 'Bの答え' })
  store.addEntry(b![0]!, 'memo', 'Bのメモ')

  const [inA, inB] = map().sources.map((s) => narrowTo(map(), s))
  assert.deepEqual(inA!.questions.map((q) => [q.text, q.notes.length]), [['両方で読む', 0]])
  assert.deepEqual(inB!.questions.map((q) => [q.text, q.notes.length]), [['両方で読む', 1], ['Bだけ', 0]])
  assert.deepEqual(plannedFor(inA!, both!).map((p) => p.source.title), ['A'])
  assert.equal(entriesOf(inA!, 'memo').length, 0)
  assert.equal(entriesOf(inB!, 'memo').length, 1)
})
