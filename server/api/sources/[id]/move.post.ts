export default defineMapHandler(async (store, event) => {
  const { direction } = await readInput(event)
  store.moveSource(idParam(event), direction)
})
