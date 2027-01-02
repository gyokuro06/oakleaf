export default defineMapHandler(async (store, event) => {
  const { removed } = await readInput(event)
  store.setRemoved(idParam(event), removed === true)
})
