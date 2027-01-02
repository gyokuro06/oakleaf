/** laterは「見たうえで、まだ決めない」。nullの未定とは分ける */
export type Level = 'focus' | 'skim' | 'skip' | 'later'
export type SourceKind = '物理本' | 'Kindle' | 'PDF' | '記事'

/** 重点箇所を何のために読むか。土台は「問いを出せるようになる」ための箇所 */
export type Link = { role: 'base' } | { role: 'question'; questionId: number }

/** メモ、やること、後で読む資料 */
export type EntryKind = 'memo' | 'todo' | 'material'

/** 読みながら章に書き留めたもの。URLは本文にそのまま含める */
export interface Entry {
  id: number
  kind: EntryKind
  text: string
  done: boolean
}

export interface EntryChange {
  text?: unknown
  done?: unknown
  removed?: unknown
}

export interface Section {
  id: number
  heading: string
  /** nullは未定 */
  level: Level | null
  link: Link | null
  readAt: string | null
  /** 書いた順 */
  entries: Entry[]
}

export interface Source {
  id: number
  kind: SourceKind
  title: string
  url: string | null
  /** 表紙やサムネイルの画像URL */
  thumbnail: string | null
  sections: Section[]
}

export interface Note {
  id: number
  text: string
  /** ページや位置。媒体で形が違うので自由記述 */
  locator: string
  sourceId: number
  sourceTitle: string
  heading: string
}

export interface Question {
  id: number
  text: string
  answerable: boolean
  notes: Note[]
}

/** 1つの目的の全体。sourcesは読書順に並ぶ */
export interface ReadingMap {
  purpose: { id: number; text: string }
  questions: Question[]
  sources: Source[]
}

export interface NewSource {
  kind: SourceKind
  title: string
  url?: string
  thumbnail?: string
  headings?: string[]
}

export interface ReadingRecord {
  text?: string
  answerable?: boolean
  newQuestion?: string
  locator?: string
}

/** リンク先のページから読み取れたもの。取れなかった項目は空 */
export interface LinkPreview {
  title: string
  thumbnail: string | null
  headings: string[]
}
