<script setup lang="ts">
/** 直前の操作の結果。取り消せるものには「元に戻す」が付く */
const { notice } = useReadingMap()
</script>

<template>
  <p v-if="notice" role="status" class="notice">
    {{ notice.text }}
    <button v-if="notice.undo" type="button" @click="notice.undo()">元に戻す</button>
  </p>
</template>

<style scoped>
.notice {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-surface-tint);
  font-weight: 700;
}

button {
  min-height: 2rem;
  margin-left: var(--space-3);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-primary);
  font-weight: 700;
  text-decoration: underline;
}
</style>
