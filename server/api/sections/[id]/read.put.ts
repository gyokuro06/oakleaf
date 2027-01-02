export default defineMapHandler(async (store, event) => {
  const { read } = await readInput(event)
  store.setRead(idParam(event), read)
})
