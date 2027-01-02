import type { Level, ReadingMap, Section } from '#shared/types/reading'

export const LEVELS: Level[] = ['focus', 'skim', 'skip']

export const LEVEL_LABELS: Record<Level | 'none', string> = {
  focus: '重点',
  skim: '流す',
  skip: '読まない',
  none: '未定',
}

export const BASE_LINK_LABEL = '土台: 問いを出せるようになる'

export function linkLabel(map: ReadingMap, { link }: Section): string {
  if (!link) return '何のために読むかは未定'
  if (link.role === 'base') return BASE_LINK_LABEL
  const question = map.questions.find((q) => q.id === link.questionId)
  return `問い: ${question?.text ?? ''}`
}
