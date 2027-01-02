<script setup lang="ts">
import type { ReadingMap, Section, Source } from '#shared/types/reading'

/** 次に読む1箇所と、それを読む理由 */
defineProps<{ map: ReadingMap; source: Source; section: Section }>()
</script>

<template>
  <section class="next">
    <div class="text">
      <div class="caption">次に読む</div>
      <h2>{{ section.heading }}</h2>
      <div>{{ source.title }}（{{ source.kind }}）</div>
      <div class="reason">{{ section.level === 'focus' ? linkLabel(map, section) : '流し読みで十分' }}</div>
    </div>
    <ReadButton :section="section" variant="accent" />
  </section>
</template>

<style scoped>
.next {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4) var(--space-8);
  padding: var(--space-5) var(--space-6);
  border-radius: var(--radius-lg);
  background: var(--color-surface-accent);
}

.text {
  flex: 1 1 18rem;
  min-width: 0;
}

.caption {
  color: var(--color-accent-text);
  font-size: var(--text-sm);
  font-weight: 700;
}

h2 {
  font-size: var(--text-2xl);
  line-height: 1.35;
}

.reason {
  margin-top: var(--space-1);
  font-weight: 500;
}
</style>
