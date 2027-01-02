export default defineMapHandler(async (store, event) => {
  const { ids } = await readInput(event)
  store.reorderSources(ids)
})
