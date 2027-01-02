<script setup lang="ts">
import type { Link, Section } from '#shared/types/reading'

/** 章を、土台か問いのどれかに紐づける。決めなくてもよい */
const { section } = defineProps<{ section: Section }>()
const { map, send } = useReadingMap()

const key = computed({
  get: () => (section.link?.role === 'question' ? String(section.link.questionId) : (section.link?.role ?? 'none')),
  set: (value) => {
    let link: Link | null = { role: 'question', questionId: Number(value) }
    if (value === 'none') link = null
    if (value === 'base') link = { role: 'base' }
    send(`/api/sections/${section.id}/link`, 'PUT', { link })
  },
})
</script>

<template>
  <label v-if="map" class="picker">
    何のために読む？（任意）
    <select v-model="key">
      <option value="none">まだ決めない</option>
      <option value="base">{{ BASE_LINK_LABEL }}</option>
      <option v-for="q in map.questions" :key="q.id" :value="String(q.id)">問い: {{ q.text }}</option>
    </select>
  </label>
</template>

<style scoped>
.picker {
  display: grid;
  gap: var(--space-2);
  min-width: 0;
  font-weight: 700;
}

select {
  width: 100%;
  min-height: var(--size-tap);
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: inherit;
  font: inherit;
  font-size: var(--text-input);
  font-weight: 400;
}
</style>
