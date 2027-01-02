import type { Level, ReadingMap, Section } from '#shared/types/reading'

export const LEVELS: Level[] = ['focus', 'skim', 'skip', 'later']

export const LEVEL_LABELS: Record<Level | 'none', string> = {
  focus: '重点',
  skim: '流す',
  skip: '読まない',
  later: '後で判断',
  none: '未定',
}

export const BASE_LINK_LABEL = '土台: 問いを出せるようになる'

export function linkLabel(map: ReadingMap, { link }: Section): string {
  if (!link) return ''
  if (link.role === 'base') return BASE_LINK_LABEL
  const question = map.questions.find((q) => q.id === link.questionId)
  return `問い: ${question?.text ?? ''}`
}
