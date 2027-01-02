export default defineMapHandler(async (store, event) => {
  const { text } = await readInput(event)
  store.setPurpose(text)
})
