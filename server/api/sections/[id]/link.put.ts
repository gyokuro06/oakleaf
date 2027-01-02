import type { Link } from '#shared/types/reading'

// 中身の検証はstoreで行う
export default defineMapHandler(async (store, event) => {
  const { link } = await readInput(event)
  store.setLink(idParam(event), (link ?? null) as Link | null)
})
