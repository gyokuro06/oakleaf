<script setup lang="ts">
/** ラベル付きの入力欄。rowsを渡すと複数行になる */
defineProps<{ label: string; placeholder?: string; rows?: number; type?: string }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <label class="field">
    {{ label }}
    <textarea v-if="rows" v-model="model" :rows="rows" :placeholder="placeholder" />
    <input v-else v-model="model" :type="type ?? 'text'" :placeholder="placeholder" />
  </label>
</template>

<style scoped>
.field {
  display: grid;
  gap: var(--space-2);
  min-width: 0;
  font-weight: 700;
}

input,
textarea {
  width: 100%;
  min-height: var(--size-tap);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-size: var(--text-input);
  font-weight: 400;
  resize: vertical;
}
</style>
