<script setup lang="ts">
import type { Source } from '#shared/types/reading'

/** 読書順の1冊（または1記事） */
const { source } = defineProps<{
  source: Source
  no: number
  first: boolean
  last: boolean
  currentId: number | null
}>()
const { map, send } = useReadingMap()

const undecided = computed(() => source.sections.some((s) => !s.level))
const focused = computed(() => source.sections.filter((s) => s.level === 'focus'))
const move = (direction: 'up' | 'down') => send(`/api/sources/${source.id}/move`, 'POST', { direction })
</script>

<template>
  <li class="source">
    <div class="about">
      <div class="no">{{ no }}</div>
      <div class="name">
        <h3>{{ source.title }}</h3>
        <div class="meta">
          {{ source.kind }}<template v-if="source.kind !== '記事'">・全{{ source.sections.length }}章</template
          ><template v-if="undecided">・濃淡が未定の箇所あり</template>
        </div>
        <div class="moves">
          <button type="button" :disabled="first" :aria-label="`${source.title}を前へ`" @click="move('up')">
            <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 12l6-6 6 6" /></svg>
          </button>
          <button type="button" :disabled="last" :aria-label="`${source.title}を後へ`" @click="move('down')">
            <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 8l6 6 6-6" /></svg>
          </button>
        </div>
      </div>
    </div>
    <div class="levels">
      <LevelStrip :sections="source.sections" :current-id="currentId" />
      <ul v-if="map && focused.length">
        <li v-for="s in focused" :key="s.id"><b>{{ s.heading }}</b>　{{ linkLabel(map, s) }}</li>
      </ul>
      <AppButton :to="`/sources/${source.id}`">{{ undecided ? '濃淡を付ける' : '濃淡を見直す' }}</AppButton>
    </div>
  </li>
</template>

<style scoped>
.source {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4) var(--space-8);
  padding: var(--space-5) 0;
  border-top: 1px solid var(--color-border);
}

.about {
  display: flex;
  flex: 1 1 18rem;
  gap: var(--space-3);
  min-width: 0;
}

.no {
  flex: none;
  min-width: 1.25em;
  color: var(--color-primary);
  font-size: var(--text-xl);
  font-weight: 700;
  line-height: 1.3;
}

.name {
  min-width: 0;
}

h3 {
  font-size: var(--text-lg);
  line-height: 1.45;
}

.meta {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.moves {
  display: flex;
  margin-left: calc(var(--space-3) * -1);
}

.moves button {
  display: grid;
  place-items: center;
  width: var(--size-tap);
  height: var(--size-tap);
  border: 0;
  background: transparent;
}

.moves button:disabled {
  opacity: 0.25;
}

svg {
  width: 1.25rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

.levels {
  display: grid;
  flex: 2 1 26rem;
  align-content: start;
  justify-items: start;
  gap: var(--space-3);
  min-width: 0;
}

.levels > :first-child {
  width: 100%;
}

ul {
  display: grid;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
