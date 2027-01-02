<script setup lang="ts">
import type { Level, Section } from '#shared/types/reading'

/** 章の一覧の1行。濃淡を選んでも高さが変わらず、続けて押せる */
const { section } = defineProps<{ section: Section }>()
const { map } = useReadingMap()
const { open, press, setLevel } = useSectionActions()

const level = computed<Level | null>({
  get: () => section.level,
  set: (value) => setLevel(section, value),
})
const readable = computed(() => section.readAt || section.level === 'focus' || section.level === 'skim')
const details = computed(() =>
  [map.value && section.level === 'focus' && linkLabel(map.value, section), entrySummary(section.entries)]
    .filter(Boolean)
    .join('　'),
)
</script>

<template>
  <li class="section">
    <button
      type="button"
      class="check"
      :class="{ hidden: !readable, done: section.readAt }"
      :aria-label="section.readAt ? `${section.heading}は読了` : `${section.heading}を読んだ`"
      @click="press(section)"
    >
      <span>✓</span>
    </button>
    <div class="name">
      <button type="button" class="heading" @click="open(section)">{{ section.heading }}</button>
      <div v-if="details" class="details">{{ details }}</div>
    </div>
    <ChoiceGroup
      v-model="level"
      class="levels"
      :label="`${section.heading}の濃淡`"
      :options="LEVELS.map((value) => ({ value, label: LEVEL_LABELS[value] }))"
    />
  </li>
</template>

<style scoped>
.section {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--space-1) var(--space-2);
  padding: var(--space-2) 0;
  border-top: 1px solid var(--color-border);
}

.check {
  display: grid;
  place-items: center;
  width: var(--size-tap);
  height: var(--size-tap);
  padding: 0;
  border: 0;
  background: transparent;
}

.check span {
  display: grid;
  place-items: center;
  width: 1.625rem;
  height: 1.625rem;
  border: 2px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
  color: transparent;
  font-weight: 700;
  line-height: 1;
}

.check.done span {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

.hidden {
  visibility: hidden;
}

.heading {
  min-height: var(--size-tap);
  padding: 0;
  border: 0;
  background: transparent;
  font-weight: 700;
  text-align: left;
}

.details {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.levels {
  grid-column: 1 / -1;
}

@container (min-width: 46rem) {
  .section {
    grid-template-columns: auto minmax(0, 1fr) 25rem;
  }

  .levels {
    grid-column: auto;
  }
}

@media (hover: hover) {
  .heading:hover {
    text-decoration: underline;
  }
}

@media (max-width: 40rem) {
  .check {
    grid-row: 1 / span 2;
    height: 100%;
  }

  .check span {
    width: 1.375rem;
    height: 1.375rem;
  }

  .heading {
    min-height: 1.75rem;
  }

  .levels {
    grid-column: 2;
  }
}
</style>
