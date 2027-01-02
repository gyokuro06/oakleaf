import type { Entry, EntryKind, ReadingMap, Section, Source } from '../types/reading'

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

/** 読む章をすべて読み終え、判断の残りもない */
export function isFinished(source: Source): boolean {
  return (
    source.sections.some((s) => s.readAt) &&
    source.sections.every((s) => s.readAt || s.level === 'skip')
  )
}

/** 最後に読んだ日時 */
export function finishedAt(source: Source): string {
  return source.sections.reduce((latest, s) => (s.readAt && s.readAt > latest ? s.readAt : latest), '')
}

/** この本から残した一言の数 */
export function noteCount(map: ReadingMap, source: Source): number {
  return map.questions.flatMap((q) => q.notes).filter((n) => n.sourceId === source.id).length
}

/** 全部の本から、ある種類の書き留めを読書順に集める */
export function entriesOf(
  map: ReadingMap,
  kind: EntryKind,
): { source: Source; section: Section; entry: Entry }[] {
  return map.sources.flatMap((source) =>
    source.sections.flatMap((section) =>
      section.entries.filter((e) => e.kind === kind).map((entry) => ({ source, section, entry })),
    ),
  )
}
