<script setup lang="ts">
import type { Section } from '#shared/types/reading'

/** 本全体の濃淡を1本の帯で見せ、押した章をその場で記録する */
const { currentId = null } = defineProps<{ sections: Section[]; currentId?: number | null }>()
const { press } = useSectionActions()

const describe = (s: Section) => `${s.heading}（${LEVEL_LABELS[s.level ?? 'none']}${s.readAt ? '・読了' : ''}）`
</script>

<template>
  <div role="group" aria-label="章ごとの濃淡" class="strip" :class="{ single: sections.length === 1 }">
    <button
      v-for="s in sections"
      :key="s.id"
      type="button"
      :title="describe(s)"
      :aria-label="describe(s)"
      :class="['cell', s.level ?? 'none', { current: s.id === currentId }]"
      @click="press(s)"
    >
      <template v-if="s.readAt">✓</template>
      <template v-else-if="s.level === 'later'">?</template>
    </button>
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
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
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
}

.later {
  background: var(--color-level-later);
}

.none {
  border: 2px dashed var(--color-level-none-border);
}

/* 隣の章にかからないよう、枠は内側に描く */
.current {
  outline: 3px solid var(--color-current);
  outline-offset: -1px;
}

.cell:focus-visible {
  outline: 3px solid var(--color-text);
  outline-offset: 1px;
}

/* 指で押す端末では、押し間違えない幅にする */
@media (pointer: coarse) {
  .strip {
    grid-template-columns: repeat(auto-fit, minmax(2.25rem, 1fr));
  }
}

@media (hover: hover) {
  .cell:hover {
    filter: brightness(0.9);
  }
}

@media (max-width: 40rem) {
  .strip {
    grid-template-columns: repeat(auto-fit, minmax(1.75rem, 1fr));
  }

  .cell {
    height: 1.75rem;
  }
}
</style>
