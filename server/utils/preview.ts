import { parse, type HTMLElement } from 'node-html-parser'
import type { LinkPreview } from '../../shared/types/reading'
import { InputError, webUrl } from './store.ts'

const MAX_BYTES = 5_000_000
const CHAPTER = /^(第?\s*[0-9０-９一二三四五六七八九十]+\s*章|chapter\s*\d+|付録|appendix)/i

/** ページから題名、表紙、目次を読み取る。見つからない項目は空で返す */
export function extractPreview(html: string, pageUrl: string): LinkPreview {
  // <pre>の改行は、本文として読むと消えるので先に<br>へ変える
  const root = parse(
    html.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, text: string) => `<div>${text.replace(/\n/g, '<br>')}</div>`),
  )
  return {
    title: findTitle(root),
    thumbnail: findThumbnail(root, pageUrl),
    headings: findHeadings(root),
  }
}

function meta(root: HTMLElement, name: string): string {
  const tag = root.querySelector(`meta[property="${name}"]`) ?? root.querySelector(`meta[name="${name}"]`)
  return decode(tag?.getAttribute('content') ?? '')
}

function decode(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function findTitle(root: HTMLElement): string {
  const title = meta(root, 'og:title') || decode(root.querySelector('title')?.text ?? '')
  // 「題名 | サイト名」の後ろを落とす
  return title.replace(/\s+[|｜]\s+[^|｜]+$/, '')
}

function findThumbnail(root: HTMLElement, pageUrl: string): string | null {
  const cover = root
    .querySelectorAll('img')
    .find((img) => /カバー|表紙|cover/i.test(`${img.getAttribute('alt')} ${img.getAttribute('src')}`))
  const source = cover?.getAttribute('src') || meta(root, 'og:image') || meta(root, 'twitter:image')
  if (!source || !URL.canParse(source, pageUrl)) return null
  const url = new URL(source, pageUrl)
  return /^https?:$/.test(url.protocol) ? url.href : null
}

function findHeadings(root: HTMLElement): string[] {
  const title = root.querySelectorAll('h1, h2, h3, h4').find((h) => /^[■●\s]*目\s*次/.test(h.text.trim()))
  if (!title) return []

  const lines: string[] = []
  for (let node = title.nextElementSibling; node; node = node.nextElementSibling) {
    if (node.tagName === title.tagName) break
    lines.push(...node.structuredText.split('\n').map(decode).filter(Boolean))
  }
  // 節まで並ぶ目次では、章だけを残す
  const chapters = lines.filter((line) => CHAPTER.test(line))
  return chapters.length >= 2 ? chapters : lines
}

function charset(contentType: string, head: string): string {
  return /charset=["']?([\w-]+)/i.exec(contentType)?.[1] ?? /charset=["']?([\w-]+)/i.exec(head)?.[1] ?? 'utf-8'
}

export async function fetchPreview(input: unknown): Promise<LinkPreview> {
  const url = webUrl(input)
  const failed = new InputError('リンク先を読み取れませんでした。題名や目次は手で入れてください。')
  let response: Response
  let bytes: Uint8Array
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(10_000),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; oakleaf)', accept: 'text/html' },
    })
    if (!response.ok || !response.headers.get('content-type')?.includes('html')) throw failed
    if (Number(response.headers.get('content-length')) > MAX_BYTES) throw failed
    bytes = new Uint8Array(await response.arrayBuffer())
  } catch {
    throw failed
  }
  if (bytes.length > MAX_BYTES) throw failed

  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 2048))
  let decoder: TextDecoder
  try {
    decoder = new TextDecoder(charset(response.headers.get('content-type') ?? '', head))
  } catch {
    decoder = new TextDecoder()
  }
  const preview = extractPreview(decoder.decode(bytes), response.url || url)
  // 自動アクセスを断るサイトは、題名がサイト名だけのページを返すことがある
  if (preview.title.toLowerCase() === new URL(url).hostname.replace(/^www\./, '')) preview.title = ''
  if (!preview.title && !preview.thumbnail && !preview.headings.length) throw failed
  return preview
}
