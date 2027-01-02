<script setup lang="ts">
import type { ReadingMap } from '#shared/types/reading'

/** 本ごとに区切り、その本のメモ・ToDo・後で読む資料をまとめて見る */
const { map } = defineProps<{ map: ReadingMap }>()

const books = computed(() =>
  map.sources
    .map((source) => ({
      source,
      kinds: ENTRY_KINDS.map((kind) => ({
        kind,
        items: entriesOf({ ...map, sources: [source] }, kind),
      })).filter((k) => k.items.length),
    }))
    .filter((b) => b.kinds.length),
)
</script>

<template>
  <p v-if="!books.length">まだありません。章を開くと、読みながら書き留められます。</p>
  <section v-for="{ source, kinds } in books" :id="`book-${source.id}`" :key="source.id" class="book">
    <div class="head">
      <BookCover :source="source" />
      <h3><NuxtLink :to="`/sources/${source.id}`">{{ source.title }}</NuxtLink></h3>
    </div>
    <div v-for="{ kind, items } in kinds" :key="kind">
      <h4>{{ ENTRY_LABELS[kind] }} {{ items.filter((i) => !i.entry.done).length }}</h4>
      <EntryList :items="items" />
    </div>
  </section>
</template>

<style scoped>
.book {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  scroll-margin-top: var(--space-4);
}

.head {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

h3 {
  min-width: 0;
  font-size: var(--text-lg);
  line-height: 1.45;
}

h3 a {
  color: inherit;
}

h4 {
  margin: 0 0 var(--space-1);
  color: var(--color-primary);
  font-size: var(--text-md);
}
</style>
