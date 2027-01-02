<script setup lang="ts">
import type { Level, Section } from '#shared/types/reading'

/** 気になる章だけ個別に選んだ後、残りの濃淡をまとめて決める */
const { sections } = defineProps<{ sections: Section[] }>()
const { send, notice } = useReadingMap()

const undecided = computed(() => sections.filter((s) => !s.level))
// 未定がなくなったら、後回しにした章を片づける番
const targets = computed(() => (undecided.value.length ? undecided.value : sections.filter((s) => s.level === 'later')))
const options = computed(() => LEVELS.filter((l) => undecided.value.length || l !== 'later'))

async function apply(level: Level) {
  const before = targets.value[0]!.level
  const ids = targets.value.map((s) => s.id)
  if (!(await send('/api/levels', 'PUT', { ids, level }))) return
  notice.value = {
    text: `${ids.length}章を「${LEVEL_LABELS[level]}」にしました。`,
    undo: () => send('/api/levels', 'PUT', { ids, level: before }),
  }
}
</script>

<template>
  <div v-if="targets.length > 1" class="bulk">
    <p>
      <b>{{ undecided.length ? '未定' : '後で判断' }}の{{ targets.length }}章をまとめて決める</b>
      <span v-if="undecided.length">気になる章を選んだら、残りは一度に決められます。</span>
    </p>
    <div class="actions">
      <AppButton v-for="l in options" :key="l" @click="apply(l)">{{ LEVEL_LABELS[l] }}</AppButton>
    </div>
  </div>
</template>

<style scoped>
.bulk {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface-tint);
}

p {
  display: grid;
  flex: 1 1 18rem;
}

span {
  font-size: var(--text-sm);
}

.actions {
  display: flex;
  flex: 0 1 34rem;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.actions > * {
  flex: 1 1 7.5rem;
}

@media (max-width: 40rem) {
  .actions > .button {
    flex: 1 1 3.5rem;
    padding-inline: 0;
    font-size: var(--text-sm);
  }
}
</style>
