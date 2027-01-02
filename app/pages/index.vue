<script setup lang="ts">
const { map } = useReadingMap()
const next = computed(() => (map.value ? findNext(map.value) : null))
</script>

<template>
  <div v-if="map" class="page">
    <NextUp v-if="next" :map="map" :source="next.source" :section="next.section" />
    <section>
      <div class="head">
        <h2>読書順</h2>
        <LevelLegend />
      </div>
      <p v-if="!map.sources.length" class="empty">
        読む本や記事を、やさしいものから順に追加してください。順番は後から変えられます。
      </p>
      <ol>
        <SourceRow
          v-for="(source, i) in map.sources"
          :key="source.id"
          :source="source"
          :no="i + 1"
          :first="i === 0"
          :last="i === map.sources.length - 1"
          :current-id="next?.section.id ?? null"
        />
      </ol>
      <AppButton to="/sources/new" class="add">本や記事を追加</AppButton>
    </section>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-8);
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

ol {
  margin: var(--space-3) 0 0;
  padding: 0;
  list-style: none;
}

.add {
  width: 100%;
  border: 2px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
}
</style>
