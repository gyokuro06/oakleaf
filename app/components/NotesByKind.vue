<script setup lang="ts">
import type { EntryKind, ReadingMap } from '#shared/types/reading'

/** 渡された範囲の書き留めを、種類を選んで続けて見る */
const { map } = defineProps<{
  map: ReadingMap
  /** どの本で書いたかも出す */
  withSource?: boolean
}>()
const kind = useState<EntryKind>('notes-kind', () => 'todo')

const items = computed(() => entriesOf(map, kind.value))
const options = computed(() =>
  ENTRY_KINDS.map((value) => ({
    value,
    label: `${ENTRY_LABELS[value]} ${entriesOf(map, value).filter((i) => !i.entry.done).length}`,
  })),
)
</script>

<template>
  <div class="notes">
    <ChoiceGroup v-model="kind" label="種類" :options="options" />
    <p v-if="!items.length">
      まだありません。章を開くと、読みながら{{ ENTRY_LABELS[kind] }}を書き留められます。
    </p>
    <EntryList :items="items" :with-source="withSource" />
  </div>
</template>

<style scoped>
.notes {
  display: grid;
  gap: var(--space-4);
}
</style>
