export default defineMapHandler(async (store, event) => {
  const { answerable } = await readInput(event)
  store.setAnswerable(idParam(event), answerable)
})
