<script setup lang="ts">
import type { EntryKind } from '#shared/types/reading'

/** 全部の本から、書き留めたものを種類ごとに見渡す */
const { map } = useReadingMap()
const { open } = useSectionActions()
const kind = useState<EntryKind>('notes-kind', () => 'todo')

const found = computed(() => (map.value ? entriesOf(map.value, kind.value) : []))
const groups = computed(() => [
  { done: false, items: found.value.filter((f) => !f.entry.done) },
  { done: true, items: found.value.filter((f) => f.entry.done) },
])
const options = computed(() =>
  ENTRY_KINDS.map((value) => {
    const count = map.value ? entriesOf(map.value, value).filter((f) => !f.entry.done).length : 0
    return { value, label: `${ENTRY_LABELS[value]} ${count}` }
  }),
)
</script>

<template>
  <section class="page">
    <h2>メモ</h2>
    <ChoiceGroup v-model="kind" label="種類" :options="options" />
    <p v-if="!found.length">
      まだありません。章を開くと、読みながら{{ ENTRY_LABELS[kind] }}を書き留められます。
    </p>
    <template v-for="group in groups" :key="String(group.done)">
      <component :is="group.done ? 'details' : 'div'" v-if="group.items.length">
        <summary v-if="group.done">済んだもの {{ group.items.length }}件</summary>
        <ul>
          <EntryRow v-for="{ source, section, entry } in group.items" :key="entry.id" :entry="entry">
            <button type="button" class="place" @click="open(section)">
              {{ source.title }}「{{ section.heading }}」
            </button>
          </EntryRow>
        </ul>
      </component>
    </template>
  </section>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-4);
  max-width: 46rem;
}

h2 {
  font-size: var(--text-xl);
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

summary {
  min-height: var(--size-tap);
  align-content: center;
  color: var(--color-text-muted);
  font-weight: 700;
  cursor: pointer;
}

.place {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  text-align: left;
}

.place:hover {
  text-decoration: underline;
}
</style>
