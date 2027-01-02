import assert from 'node:assert/strict'
import { test } from 'node:test'
import { extractPreview } from '../server/utils/preview.ts'

const page = (body: string, head = '') => `<html><head>${head}</head><body>${body}</body></html>`

test('見出しで並ぶ目次から章だけを取り、相対パスの表紙を補う', () => {
  const html = page(
    `<img src="/logo.png"><img src="/a.jpg" alt="「本」のカバー画像">
     <div><h2>目次</h2><h3>第1章　迷宮</h3><ul><li>1.1 節</li></ul><h3>第2章　事実 &amp; 嘘</h3><h2>著者</h2><p>第3章ではない</p></div>`,
    '<meta property="og:title" content="本の題名 | 出版社">',
  )
  assert.deepEqual(extractPreview(html, 'https://example.com/book/1'), {
    title: '本の題名',
    thumbnail: 'https://example.com/a.jpg',
    headings: ['第1章 迷宮', '第2章 事実 & 嘘'],
  })
})

test('整形済みテキストの目次も読める', () => {
  const html = page('<h2>目次</h2><section><div><pre>はじめに\n\n1章　A\n    1.1　節\n2章　B\n付録A　C</pre></div></section>')
  assert.deepEqual(extractPreview(html, 'https://example.com').headings, ['1章 A', '2章 B', '付録A C'])
})

test('章の形でなければ全行を、目次がなければ空を返す', () => {
  const html = page('<h3>目次</h3><ul><li>序論</li><li>本論</li></ul>')
  assert.deepEqual(extractPreview(html, 'https://example.com').headings, ['序論', '本論'])
  assert.deepEqual(extractPreview(page('<p>記事</p>', '<title>記事名</title>'), 'https://example.com'), {
    title: '記事名', thumbnail: null, headings: [],
  })
})
