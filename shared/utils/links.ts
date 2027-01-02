const URL_PATTERN = /https?:\/\/[\w\-.~:/?#[\]@!$&'()*+,;=%]+/gi

/** 文中のURLを見つけ、地の文と分ける。文末の句読点や閉じ括弧はURLに含めない */
export function splitLinks(text: string): { text: string; url: boolean }[] {
  const parts: { text: string; url: boolean }[] = []
  let end = 0
  for (const match of text.matchAll(URL_PATTERN)) {
    const url = match[0].replace(/[).,;:!?'\]]+$/, '')
    if (match.index > end) parts.push({ text: text.slice(end, match.index), url: false })
    parts.push({ text: url, url: true })
    end = match.index + url.length
  }
  if (end < text.length) parts.push({ text: text.slice(end), url: false })
  return parts
}

/** 書き留めた資料から、本や記事として登録するときの題名とURLを取り出す */
export function asSource(text: string): { title: string; url: string } {
  const parts = splitLinks(text)
  const words = parts.filter((p) => !p.url).map((p) => p.text).join(' ')
  return {
    title: words.trim().split('\n')[0]!.trim(),
    url: parts.find((p) => p.url)?.text ?? '',
  }
}
