import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, afterEach, test } from 'node:test'
import { createStore, InputError, type Store } from '../server/utils/store.ts'
import { findNext, plannedFor } from '../shared/utils/reading.ts'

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

test('読書順を入れ替えられ、端では変わらない', () => {
  store.setPurpose('目的')
  const [, b, c] = [book('A'), book('B'), book('C')]
  const titles = () => map().sources.map((s) => s.title).join('')
  store.moveSource(c, 'up')
  assert.equal(titles(), 'ACB')
  store.moveSource(b, 'down')
  assert.equal(titles(), 'ACB')
})

test('濃淡と紐づけは別々に変えられ、互いを消さない', () => {
  store.setPurpose('目的')
  book('本')
  store.addQuestion('問い')
  const id = map().sources[0]!.sections[0]!.id
  const questionId = map().questions[0]!.id
  store.setLevel(id, 'focus')
  store.setLink(id, { role: 'question', questionId })
  store.setLevel(id, 'skim')
  store.setLevel(id, 'focus')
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
  store.setLevel(a!.sections[0]!.id, 'skip')
  store.setLevel(a!.sections[1]!.id, 'skim')
  store.setLevel(b!.sections[0]!.id, 'focus')
  assert.equal(findNext(map())!.section.id, a!.sections[1]!.id)
  store.markRead(a!.sections[1]!.id)
  assert.equal(findNext(map())!.section.id, b!.sections[0]!.id)
})

test('記録すると、一言が参照付きで問いに残り、新しい問いも増える', () => {
  store.setPurpose('目的')
  book('本')
  store.addQuestion('問い')
  const id = map().sources[0]!.sections[0]!.id
  const questionId = map().questions[0]!.id
  store.setLevel(id, 'focus')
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
  store.setLevel(id, 'focus')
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
