export default defineMapHandler(async (store, event) => {
  store.changeEntry(idParam(event), await readInput(event))
})
