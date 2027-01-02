<template>
  <ul class="legend" aria-label="色の意味">
    <li v-for="(label, level) in LEVEL_LABELS" :key="level">
      <span aria-hidden="true" :class="['swatch', level]" />{{ label }}
    </li>
  </ul>
</template>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-sm);
}

li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.swatch {
  width: 1.125rem;
  height: 1.125rem;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
}

.focus {
  background: var(--color-level-focus);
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

@media (max-width: 40rem) {
  .legend {
    gap: var(--space-1) var(--space-2);
  }

  li {
    gap: var(--space-1);
  }

  .swatch {
    width: 0.875rem;
    height: 0.875rem;
  }
}
</style>
