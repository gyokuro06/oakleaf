<script setup lang="ts">
/** 見出しと要約だけを見せ、押すと中身が開く欄。開閉はほかの本に移っても保つ */
const { id } = defineProps<{ id: string; title: string; summary: string }>()
const open = useState(`fold-${id}`, () => false)
</script>

<template>
  <details class="fold" :open="open" @toggle="open = ($event.target as HTMLDetailsElement).open">
    <summary>
      <h3>{{ title }}</h3>
      <span class="summary">{{ summary }}</span>
    </summary>
    <div class="content"><slot /></div>
  </details>
</template>

<style scoped>
.fold {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

summary {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: var(--size-tap);
  padding: var(--space-2) var(--space-4);
  cursor: pointer;
  list-style: none;
}

summary::-webkit-details-marker {
  display: none;
}

summary::before {
  flex: none;
  width: 0.5em;
  height: 0.5em;
  border: solid var(--color-primary);
  border-width: 0 2px 2px 0;
  content: '';
  transform: rotate(-45deg);
}

.fold[open] > summary::before {
  transform: rotate(45deg);
}

h3 {
  flex: none;
  font-size: var(--text-md);
}

.summary {
  min-width: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.content {
  padding: var(--space-2) var(--space-4) var(--space-4);
}
</style>
