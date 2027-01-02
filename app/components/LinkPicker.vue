<script setup lang="ts">
import type { Link, Section } from '#shared/types/reading'

/** 重点の章を、土台か問いのどれかに紐づける */
const { section } = defineProps<{ section: Section }>()
const { map, send } = useReadingMap()
const open = ref(false)

const options = computed<{ key: string; label: string; link: Link; on: boolean }[]>(() => [
  { key: 'base', label: BASE_LINK_LABEL, link: { role: 'base' }, on: section.link?.role === 'base' },
  ...(map.value?.questions ?? []).map((q) => ({
    key: String(q.id),
    label: `問い: ${q.text}`,
    link: { role: 'question' as const, questionId: q.id },
    on: section.link?.role === 'question' && section.link.questionId === q.id,
  })),
])

async function pick(link: Link) {
  if (await send(`/api/sections/${section.id}/link`, 'PUT', link)) open.value = false
}
</script>

<template>
  <div v-if="map">
    <button type="button" class="current" :aria-expanded="open" @click="open = !open">
      <span>{{ linkLabel(map, section) }}</span>
      <span class="change">{{ open ? '閉じる' : '変更' }}</span>
    </button>
    <div v-if="open" role="group" aria-label="何のために読むか" class="options">
      <button v-for="o in options" :key="o.key" type="button" :aria-pressed="o.on" @click="pick(o.link)">
        {{ o.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
button {
  width: 100%;
  min-height: var(--size-tap);
  padding: var(--space-2) var(--space-3);
  border: 0;
  background: transparent;
  text-align: left;
}

.current {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
}

.change {
  flex: none;
  color: var(--color-primary);
  font-weight: 700;
}

.options {
  margin-top: var(--space-1);
  border-radius: var(--radius-md);
  background: var(--color-surface-tint);
}

.options [aria-pressed='true'] {
  font-weight: 700;
}
</style>
