<script setup lang="ts" generic="T extends string | boolean">
/** いくつかの中から1つを選ぶボタンの並び */
defineProps<{ label: string; options: { value: T; label: string }[] }>()
const model = defineModel<T | null>({ required: true })
</script>

<template>
  <div role="group" :aria-label="label" class="group">
    <button
      v-for="option in options"
      :key="String(option.value)"
      type="button"
      :aria-pressed="model === option.value"
      :data-value="option.value"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}

button {
  flex: 1 1 4.75rem;
  min-height: var(--size-tap);
  padding: 0 var(--space-1);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-weight: 700;
  white-space: nowrap;
}

/* 4つのときは横1列、入りきらない幅では2列ずつにそろえる */
.group:has(> :nth-child(4):last-child) button {
  flex-basis: clamp(25% - var(--space-1), (15rem - 100%) * 999, 50% - var(--space-1));
  font-size: var(--text-sm);
}

button[aria-pressed='true'] {
  border-color: var(--color-text);
  background: var(--color-primary);
  color: var(--color-text-inverse);
  box-shadow: inset 0 0 0 1px var(--color-text);
}

/* 濃淡を選ぶときは、帯と同じ色にする */
button[aria-pressed='true'][data-value='skim'] {
  background: var(--color-level-skim);
  color: var(--color-text);
}

button[aria-pressed='true'][data-value='skip'] {
  background: var(--color-level-skip);
  color: var(--color-text);
}

button[aria-pressed='true'][data-value='later'] {
  background: var(--color-level-later);
  color: var(--color-text);
}

@media (max-width: 40rem) {
  /* 章が並ぶと枠だらけになるので、選んだものだけを目立たせる */
  button[aria-pressed='false'] {
    border-color: var(--color-border);
    color: var(--color-text-muted);
    font-weight: 500;
  }
}
</style>
