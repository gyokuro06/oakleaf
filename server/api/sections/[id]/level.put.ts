export default defineMapHandler(async (store, event) => {
  const { level } = await readInput(event)
  store.setLevel(idParam(event), level)
})
