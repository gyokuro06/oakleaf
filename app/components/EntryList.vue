<script setup lang="ts">
import type { Entry, Section, Source } from '#shared/types/reading'

/** 書き留めたものを、どの章で書いたかを添えて並べる。済んだものは下に畳む */
const { items } = defineProps<{
  items: { source: Source; section: Section; entry: Entry }[]
  /** 章の前に本の題名も出す */
  withSource?: boolean
}>()
const { open } = useSectionActions()
const groups = computed(() =>
  [false, true]
    .map((done) => ({ done, items: items.filter((i) => i.entry.done === done) }))
    .filter((g) => g.items.length),
)
</script>

<template>
  <component :is="group.done ? 'details' : 'div'" v-for="group in groups" :key="String(group.done)">
    <summary v-if="group.done">済んだもの {{ group.items.length }}件</summary>
    <ul>
      <EntryRow v-for="{ source, section, entry } in group.items" :key="entry.id" :entry="entry">
        <button type="button" class="place" @click="open(section)">
          {{ withSource ? `${source.title}「${section.heading}」` : section.heading }}
        </button>
      </EntryRow>
    </ul>
  </component>
</template>

<style scoped>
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
