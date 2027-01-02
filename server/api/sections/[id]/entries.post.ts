/** 後で読む資料がURLだけなら、題名を補う。取れなくてもURLのまま残す */
async function withTitle(text: string): Promise<string> {
  const [link, ...rest] = splitLinks(text.trim())
  if (!link?.url || rest.length) return text
  const title = await fetchPreview(link.text).then((p) => p.title, () => '')
  return title ? `${title}\n${link.text}` : text
}

export default defineMapHandler(async (store, event) => {
  const { kind, text } = await readInput(event)
  const complete = kind === 'material' && typeof text === 'string' ? await withTitle(text) : text
  store.addEntry(idParam(event), kind, complete)
})
