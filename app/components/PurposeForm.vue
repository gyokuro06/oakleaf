<script setup lang="ts">
const { map, send } = useReadingMap()
const emit = defineEmits<{ saved: [] }>()
const text = ref(map.value?.purpose.text ?? '')

async function save() {
  if (await send('/api/purpose', 'PUT', { text: text.value })) emit('saved')
}
</script>

<template>
  <form class="form" @submit.prevent="save">
    <TextField
      v-model="text"
      label="何のために読む？"
      placeholder="例: DBのプロジェクトで、設計に参加できるようになる"
    />
    <AppButton variant="accent" type="submit">目的を決める</AppButton>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  gap: var(--space-4);
  justify-items: start;
  max-width: 42rem;
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-surface-tint);
  color: var(--color-text);
}

.form > :first-child {
  width: 100%;
}
</style>
