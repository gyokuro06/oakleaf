/** つまみを上下に動かして、縦に並んだ行を入れ替える */
export function useDragOrder(
  list: Readonly<Ref<HTMLElement | null>>,
  ids: () => number[],
  save: (ids: number[]) => Promise<unknown>,
) {
  const dragging = ref<number | null>(null)
  /** 動かしている間だけの仮の並び */
  const order = ref<number[] | null>(null)

  function place(id: number, index: number) {
    const rest = (order.value ?? ids()).filter((x) => x !== id)
    rest.splice(index, 0, id)
    order.value = rest
  }

  async function commit() {
    const next = order.value
    if (next && next.join() !== ids().join()) await save(next)
    order.value = null
  }

  function start(event: PointerEvent, id: number) {
    if (event.button !== 0) return
    event.preventDefault()
    dragging.value = id
    order.value = ids()

    // 行が並び替わるとつまみ自体も動くので、イベントは画面全体で受ける
    const controller = new AbortController()
    const move = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return
      const edge = 64
      if (e.clientY < edge) window.scrollBy(0, -12)
      if (e.clientY > window.innerHeight - edge) window.scrollBy(0, 12)
      const rows = [...(list.value?.children ?? [])] as HTMLElement[]
      const above = rows.filter((row) => {
        const { top, height } = row.getBoundingClientRect()
        return Number(row.dataset.id) !== id && top + height / 2 < e.clientY
      })
      place(id, above.length)
    }
    const end = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return
      controller.abort()
      dragging.value = null
      if (e.type === 'pointercancel') order.value = null
      else commit()
    }
    const options = { signal: controller.signal }
    window.addEventListener('pointermove', move, options)
    window.addEventListener('pointerup', end, options)
    window.addEventListener('pointercancel', end, options)
  }

  /** キーボードでは、つまみを選んで上下キー */
  async function step(id: number, by: -1 | 1) {
    const index = ids().indexOf(id) + by
    if (index < 0 || index >= ids().length) return
    place(id, index)
    await commit()
  }

  return { dragging, order, start, step }
}
