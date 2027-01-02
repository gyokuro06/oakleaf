<script setup lang="ts">
import type { Source } from '#shared/types/reading'

/** 読書順の一覧。つまみで並べ替える */
const { sources } = defineProps<{ sources: Source[]; currentId: number | null }>()
const { send } = useReadingMap()

const list = useTemplateRef<HTMLElement>('list')
const { dragging, order, start, step } = useDragOrder(
  list,
  () => sources.map((s) => s.id),
  (ids) => send('/api/sources/order', 'PUT', { ids }),
)
const ordered = computed(() => {
  const byId = new Map(sources.map((s) => [s.id, s]))
  return order.value ? order.value.flatMap((id) => byId.get(id) ?? []) : sources
})

async function stepAndFocus(event: KeyboardEvent, id: number, by: -1 | 1) {
  const handle = event.currentTarget as HTMLElement
  await step(id, by)
  await nextTick()
  handle.focus()
}
</script>

<template>
  <ol ref="list">
    <SourceRow
      v-for="(source, i) in ordered"
      :key="source.id"
      :data-id="source.id"
      :source="source"
      :no="i + 1"
      :current-id="currentId"
      :class="{ dragging: dragging === source.id }"
    >
      <template v-if="sources.length > 1" #handle>
        <button
          type="button"
          class="handle"
          :aria-label="`${source.title}を並べ替える。上下キーでも動かせます`"
          title="ドラッグで並べ替え"
          @pointerdown="start($event, source.id)"
          @keydown.up.prevent="stepAndFocus($event, source.id, -1)"
          @keydown.down.prevent="stepAndFocus($event, source.id, 1)"
        >
          <svg aria-hidden="true" viewBox="0 0 12 20">
            <circle v-for="n in 6" :key="n" :cx="n % 2 ? 3 : 9" :cy="Math.ceil(n / 2) * 6 - 2" r="1.6" />
          </svg>
        </button>
      </template>
    </SourceRow>
  </ol>
</template>

<style scoped>
ol {
  margin: var(--space-3) 0 0;
  padding: 0;
  list-style: none;
}

.dragging {
  position: relative;
  z-index: 1;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lift);
}

.handle {
  display: grid;
  flex: none;
  place-items: center;
  align-self: start;
  width: 2rem;
  height: 4rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  cursor: grab;
  touch-action: none;
}

@media (pointer: coarse) {
  .handle {
    width: var(--size-tap);
    margin-left: calc(var(--space-3) * -1);
  }
}

.dragging .handle {
  cursor: grabbing;
}

svg {
  width: 0.75rem;
  fill: currentColor;
}

@media (max-width: 40rem) {
  .handle {
    height: 3.5rem;
  }
}
</style>
