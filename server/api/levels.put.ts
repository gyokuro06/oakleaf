export default defineMapHandler(async (store, event) => {
  const { ids, level } = await readInput(event)
  store.setLevels(ids, level)
})
