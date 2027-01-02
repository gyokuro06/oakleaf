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
  flex: 1 1 5.5rem;
  min-height: var(--size-tap);
  padding: 0 var(--space-2);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-weight: 700;
  white-space: nowrap;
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
</style>
