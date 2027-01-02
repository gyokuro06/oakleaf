<script setup lang="ts">
const { map } = useReadingMap()
const next = computed(() => (map.value ? findNext(map.value) : null))
const reading = computed(() => map.value?.sources.filter((s) => !isFinished(s)) ?? [])
const finished = computed(() => map.value?.sources.filter(isFinished) ?? [])
</script>

<template>
  <div v-if="map" class="page">
    <NextUp v-if="next" :map="map" :source="next.source" :section="next.section" />
    <section>
      <div class="head">
        <h2>読書順</h2>
        <LevelLegend />
      </div>
      <p v-if="!reading.length" class="empty">
        {{
          finished.length
            ? '並べた本はすべて読み終えました。次に読みたいものがあれば追加してください。'
            : '読む本や記事を、やさしいものから順に追加してください。順番は後から変えられます。'
        }}
      </p>
      <SourceList :sources="reading" :current-id="next?.section.id ?? null" />
      <AppButton to="/sources/new" class="add">本や記事を追加</AppButton>
    </section>
    <FinishedShelf v-if="finished.length" :map="map" :sources="finished" />
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-8);
}

.page > * {
  min-width: 0;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-6);
}

h2 {
  font-size: var(--text-xl);
}

.empty {
  margin-top: var(--space-4);
}

.add {
  width: 100%;
  border: 2px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
}
</style>
