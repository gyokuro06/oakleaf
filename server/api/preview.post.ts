export default defineInputHandler(async (event) => fetchPreview((await readInput(event)).url))
