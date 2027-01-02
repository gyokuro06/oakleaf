import type { Link } from '#shared/types/reading'

// 中身の検証はstoreで行う
export default defineMapHandler(async (store, event) => {
  store.setLink(idParam(event), (await readInput(event)) as unknown as Link)
})
