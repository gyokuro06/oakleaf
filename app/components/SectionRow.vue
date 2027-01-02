<script setup lang="ts">
import type { Level, Section } from '#shared/types/reading'

/** 1つの章の濃淡を決める */
const { section } = defineProps<{ section: Section }>()
const { send } = useReadingMap()

const level = computed<Level | null>({
  get: () => section.level,
  set: (value) => send(`/api/sections/${section.id}/level`, 'PUT', { level: value }),
})
const options = LEVELS.map((value) => ({ value, label: LEVEL_LABELS[value] }))
</script>

<template>
  <li class="section">
    <h3>{{ section.heading }}</h3>
    <div class="controls">
      <ChoiceGroup v-model="level" :label="`${section.heading}の濃淡`" :options="options" />
      <LinkPicker v-if="section.level === 'focus'" :section="section" />
      <ReadButton v-if="section.level === 'focus' || section.level === 'skim'" :section="section" class="read" />
    </div>
  </li>
</template>

<style scoped>
.section {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-8);
  padding: var(--space-4) 0;
  border-top: 1px solid var(--color-border);
}

h3 {
  flex: 1 1 18rem;
  min-width: 0;
  font-size: var(--text-md);
  line-height: 1.5;
}

.controls {
  display: grid;
  flex: 1 1 20rem;
  align-content: start;
  gap: var(--space-2);
  min-width: 0;
}

.read {
  justify-self: start;
}
</style>
