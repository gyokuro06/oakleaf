import type { Entry, EntryKind, Level, ReadingMap, Section } from '#shared/types/reading'

export const LEVELS: Level[] = ['focus', 'skim', 'skip', 'later']

export const LEVEL_LABELS: Record<Level | 'none', string> = {
  focus: '重点',
  skim: '流す',
  skip: '読まない',
  later: '後で判断',
  none: '未定',
}

export const ENTRY_KINDS: EntryKind[] = ['memo', 'todo', 'material']

export const ENTRY_LABELS: Record<EntryKind, string> = {
  memo: 'メモ',
  todo: 'ToDo',
  material: '後で読む',
}

/** 残っている書き留めの数。済んだものは数えない */
export function entrySummary(entries: Entry[]): string {
  return ENTRY_KINDS.map((kind) => {
    const count = entries.filter((e) => e.kind === kind && !e.done).length
    return count && `${ENTRY_LABELS[kind]}${count}`
  })
    .filter(Boolean)
    .join('・')
}

export const BASE_LINK_LABEL = '土台: 問いを出せるようになる'

export function linkLabel(map: ReadingMap, { link }: Section): string {
  if (!link) return ''
  if (link.role === 'base') return BASE_LINK_LABEL
  const question = map.questions.find((q) => q.id === link.questionId)
  return `問い: ${question?.text ?? ''}`
}
