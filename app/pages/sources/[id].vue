<script setup lang="ts">
const { map } = useReadingMap()
const route = useRoute()
const source = computed(() => map.value?.sources.find((s) => s.id === Number(route.params.id)))
// この本だけに絞った地図。目的全体と同じ部品で見せる
const own = computed(() => map.value && source.value && narrowTo(map.value, source.value))
const entries = computed(() => source.value?.sections.flatMap((s) => s.entries) ?? [])
const notesSummary = computed(
  () => entrySummary(entries.value) || (entries.value.length ? 'すべて済み' : 'まだありません'),
)
const questionsSummary = computed(() => {
  const questions = own.value?.questions ?? []
  if (!questions.length) return 'まだありません'
  return `${questions.length}件のうち${questions.filter((q) => q.answerable).length}件に答えられる`
})
</script>

<template>
  <section>
    <AppButton variant="text" to="/">← 読書順に戻る</AppButton>
    <p v-if="!source">この本や記事は見つかりません。</p>
    <template v-else>
      <div class="about">
        <BookCover :source="source" />
        <div class="name">
          <h2>{{ source.title }}</h2>
          <p class="meta">
            {{ source.kind }}
            <template v-if="isFinished(source)">・読了</template>
            <a v-if="source.url" :href="source.url" target="_blank" rel="noreferrer">リンクを開く</a>
          </p>
          <CoverForm v-if="!source.thumbnail" :key="source.id" :source="source" />
        </div>
      </div>
      <LevelStrip :sections="source.sections" class="strip" />
      <div v-if="own" class="folds">
        <FoldSection id="questions" title="この本の問い" :summary="questionsSummary">
          <QuestionRow v-for="q in own.questions" :key="q.id" :question="q" :map="own" />
          <p v-if="!own.questions.length">章を重点にして問いを選ぶと、ここに並びます。</p>
        </FoldSection>
        <FoldSection id="notes" title="この本のメモ" :summary="notesSummary">
          <NotesByKind :map="own" />
        </FoldSection>
      </div>
      <BulkLevels :sections="source.sections" />
      <ol>
        <SectionRow v-for="s in source.sections" :key="s.id" :section="s" />
      </ol>
      <RemoveSource :source="source" />
    </template>
  </section>
</template>

<style scoped>
.about {
  display: flex;
  gap: var(--space-4);
}

.name {
  flex: 1;
  min-width: 0;
}

h2 {
  font-size: var(--text-2xl);
  line-height: 1.35;
}

.meta {
  color: var(--color-text-muted);
}

.meta a {
  margin-left: var(--space-2);
  color: var(--color-primary);
}

.folds {
  display: grid;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
}

.strip {
  margin: var(--space-4) 0 var(--space-5);
}

ol {
  container-type: inline-size;
  margin: var(--space-4) 0;
  padding: 0;
  border-bottom: 1px solid var(--color-border);
  list-style: none;
}
</style>
