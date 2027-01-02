import type { ReadingMap, Section, Source } from '../types/reading'

/** 次に読む箇所。読書順で最初の、未読の重点か流す章 */
export function findNext(map: ReadingMap): { source: Source; section: Section } | null {
  for (const source of map.sources) {
    for (const section of source.sections) {
      if (!section.readAt && (section.level === 'focus' || section.level === 'skim')) {
        return { source, section }
      }
    }
  }
  return null
}

/** この問いのために、これから読む箇所 */
export function plannedFor(map: ReadingMap, questionId: number): { source: Source; section: Section }[] {
  return map.sources.flatMap((source) =>
    source.sections
      .filter(
        (s) =>
          !s.readAt &&
          s.level === 'focus' &&
          s.link?.role === 'question' &&
          s.link.questionId === questionId,
      )
      .map((section) => ({ source, section })),
  )
}
