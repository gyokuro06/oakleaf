import type { LinkPreview, ReadingMap } from '#shared/types/reading'

interface MapResponse {
  map: ReadingMap | null
  id: number | null
}

interface Notice {
  text: string
  undo?: () => unknown
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH'

// 続けて押されても、古い応答が新しい状態を上書きしないよう順番に送る
let queue: Promise<unknown> = Promise.resolve()

/** 目的全体の状態と、サーバーへの更新 */
export function useReadingMap() {
  const map = useState<ReadingMap | null>('map', () => null)
  const loaded = useState('loaded', () => false)
  const error = useState('error', () => '')
  const notice = useState<Notice | null>('notice', () => null)
  /** たった今読み終えた本。お祝いを出すのに使う */
  const justFinished = useState<number | null>('just-finished', () => null)

  async function call<T>(url: string, method: Method, body?: object): Promise<T | null> {
    error.value = ''
    notice.value = null
    try {
      return (await $fetch(url, { method, body })) as T
    } catch (e) {
      const message = (e as { data?: { data?: { message?: string } } }).data?.data?.message
      error.value = message ?? '保存や読み込みができませんでした。サーバーが動いているか確認してください。'
      return null
    }
  }

  async function update(url: string, method: Method, body?: object) {
    const response = await call<MapResponse>(url, method, body)
    if (!response) return null
    const unfinished = new Set(map.value?.sources.filter((s) => !isFinished(s)).map((s) => s.id))
    map.value = response.map
    loaded.value = true
    const finished = response.map?.sources.find((s) => unfinished.has(s.id) && isFinished(s))
    if (finished) justFinished.value = finished.id
    return response
  }

  /** 失敗したらnullを返し、errorに理由を入れる */
  function send(...args: Parameters<typeof update>): Promise<MapResponse | null> {
    const result = queue.then(() => update(...args))
    queue = result
    return result
  }

  return {
    map,
    loaded,
    error,
    notice,
    justFinished,
    send,
    load: () => send('/api/map', 'GET'),
    preview: (url: string) => call<LinkPreview>('/api/preview', 'POST', { url }),
  }
}
