<script setup lang="ts">
import type { Section } from '#shared/types/reading'

/** 本全体の濃淡を1本の帯で見せる */
const { sections, currentId = null } = defineProps<{ sections: Section[]; currentId?: number | null }>()

const label = computed(() =>
  (['focus', 'skim', 'skip', 'none'] as const)
    .map((l) => `${LEVEL_LABELS[l]}${sections.filter((s) => (s.level ?? 'none') === l).length}`)
    .join('、'),
)
</script>

<template>
  <div role="img" :aria-label="label" class="strip" :class="{ single: sections.length === 1 }">
    <span
      v-for="s in sections"
      :key="s.id"
      :title="s.heading"
      :class="['cell', s.level ?? 'none', { current: s.id === currentId }]"
    >{{ s.readAt ? '✓' : '' }}</span>
  </div>
</template>

<style scoped>
.strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(1.25rem, 1fr));
  gap: var(--space-1);
}

.single {
  max-width: 6rem;
}

.cell {
  display: grid;
  place-items: center;
  height: 2.75rem;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-weight: 700;
}

.focus {
  background: var(--color-level-focus);
  color: var(--color-text-inverse);
}

.skim {
  background: var(--color-level-skim);
}

.skip {
  border-color: var(--color-level-skip-border);
  background: var(--color-level-skip);
}

.none {
  border: 2px dashed var(--color-level-none-border);
}

.current {
  outline: 3px solid var(--color-current);
  outline-offset: 2px;
}
</style>
