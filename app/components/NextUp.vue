<script setup lang="ts">
import type { ReadingMap, Section, Source } from '#shared/types/reading'

/** 次に読む1箇所と、それを読む理由 */
const { section } = defineProps<{ map: ReadingMap; source: Source; section: Section }>()
const { open, press } = useSectionActions()
</script>

<template>
  <section class="next">
    <BookCover :source="source" />
    <div class="text">
      <div class="caption">次に読む</div>
      <h2>{{ section.heading }}</h2>
      <NuxtLink :to="`/sources/${source.id}`">{{ source.title }}</NuxtLink>
      <div class="reason">
        {{ section.level === 'skim' ? '流し読みで十分' : linkLabel(map, section) || '重点的に読む' }}
      </div>
    </div>
    <div class="actions">
      <AppButton @click="open(section)">メモ</AppButton>
      <AppButton variant="accent" class="done" @click="press(section)">読んだ</AppButton>
    </div>
  </section>
</template>

<style scoped>
.next {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4) var(--space-5);
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-surface-accent);
}

.text {
  flex: 1 1 12rem;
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

a {
  color: inherit;
}

.actions {
  display: flex;
  /* 横に並べる幅がなければ、1段使って大きく出す */
  flex: 1 0 clamp(13rem, (30rem - 100%) * 999, 100%);
  gap: var(--space-2);
  max-width: max(14rem, (30rem - 100%) * 999);
}

.done {
  flex: 1;
}

.reason {
  margin-top: var(--space-1);
  font-weight: 500;
}
</style>
