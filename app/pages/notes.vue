<script setup lang="ts">
/** 書き留めたものを、本をまたいで種類ごとに、または本ごとに見渡す */
const { map } = useReadingMap()
const route = useRoute()
const view = useState<'kind' | 'book'>('notes-view', () => 'kind')
// 本の画面から来たときは、その本の位置を開く
if (route.hash.startsWith('#book-')) view.value = 'book'
</script>

<template>
  <section v-if="map" class="page">
    <div class="head">
      <h2>メモ</h2>
      <ChoiceGroup
        v-model="view"
        label="見かた"
        class="view"
        :options="[
          { value: 'kind', label: '全部の本' },
          { value: 'book', label: '本ごと' },
        ]"
      />
    </div>
    <NotesByKind v-if="view === 'kind'" :map="map" />
    <NotesByBook v-else :map="map" />
  </section>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-5);
  max-width: 46rem;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.view {
  flex: 0 1 15rem;
}

h2 {
  font-size: var(--text-xl);
}
</style>
