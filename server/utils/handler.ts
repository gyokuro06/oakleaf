import type { H3Event } from 'h3'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createStore, InputError, type Store } from './store'

let store: Store | undefined

function useStore(): Store {
  if (!store) {
    const path = resolve(process.env.OAKLEAF_DB || 'data/oakleaf.db')
    mkdirSync(dirname(path), { recursive: true })
    store = createStore(path)
  }
  return store
}

/** 入力の誤りを、画面に出せる形のエラーに変える */
export function defineInputHandler<T>(work: (event: H3Event) => T | Promise<T>) {
  return defineEventHandler(async (event) => {
    try {
      return await work(event)
    } catch (error) {
      if (error instanceof InputError) {
        throw createError({ statusCode: 400, data: { message: error.message } })
      }
      throw error
    }
  })
}

/** 処理のあと、いつも最新の全体を返す。1人用でデータが小さいので差分は返さない */
export function defineMapHandler(work: (store: Store, event: H3Event) => unknown) {
  return defineInputHandler(async (event) => {
    const store = useStore()
    const result = await work(store, event)
    return { map: store.getMap(), id: typeof result === 'number' ? result : null }
  })
}

export async function readInput(event: H3Event): Promise<Record<string, unknown>> {
  const body = await readBody(event)
  if (!body || typeof body !== 'object') throw new InputError('送られた内容を読み取れませんでした。')
  return body
}

export function idParam(event: H3Event): number {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw new InputError('番号が正しくありません。')
  return id
}
