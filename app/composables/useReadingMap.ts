import type { ReadingMap } from '#shared/types/reading'

interface MapResponse {
  map: ReadingMap | null
  id: number | null
}

// 続けて押されても、古い応答が新しい状態を上書きしないよう順番に送る
let queue: Promise<unknown> = Promise.resolve()

/** 目的全体の状態と、サーバーへの更新 */
export function useReadingMap() {
  const map = useState<ReadingMap | null>('map', () => null)
  const loaded = useState('loaded', () => false)
  const error = useState('error', () => '')
  const notice = useState('notice', () => '')

  async function request(url: string, method: 'GET' | 'POST' | 'PUT' | 'PATCH', body?: object) {
    error.value = ''
    notice.value = ''
    try {
      const response = await $fetch<MapResponse>(url, { method, body })
      map.value = response.map
      loaded.value = true
      return response
    } catch (e) {
      const message = (e as { data?: { data?: { message?: string } } }).data?.data?.message
      error.value = message ?? '保存や読み込みができませんでした。サーバーが動いているか確認してください。'
      return null
    }
  }

  /** 失敗したらnullを返し、errorに理由を入れる */
  function send(...args: Parameters<typeof request>): Promise<MapResponse | null> {
    const result = queue.then(() => request(...args))
    queue = result
    return result
  }

  return { map, loaded, error, notice, send, load: () => send('/api/map', 'GET') }
}
