/** リンク先から表紙だけを取る。題名や目次は変えない */
export default defineMapHandler(async (store, event) => {
  const { url } = await readInput(event)
  const { thumbnail } = await fetchPreview(url)
  if (!thumbnail) throw new InputError('そのページから表紙を見つけられませんでした。')
  store.setCover(idParam(event), url, thumbnail)
})
