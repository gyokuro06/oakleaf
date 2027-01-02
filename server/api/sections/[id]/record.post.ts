export default defineMapHandler(async (store, event) => {
  store.recordReading(idParam(event), await readInput(event))
})
