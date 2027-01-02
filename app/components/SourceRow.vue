<script setup lang="ts">
import type { Source } from '#shared/types/reading'

/** 読書順の1冊（または1記事） */
const { source } = defineProps<{ source: Source; no: number; currentId: number | null }>()
const { map } = useReadingMap()
const { open } = useSectionActions()

const count = (test: (s: Source['sections'][number]) => unknown) => source.sections.filter(test).length
const meta = computed(() => {
  const read = count((s) => s.readAt)
  const toRead = count((s) => s.readAt || s.level === 'focus' || s.level === 'skim')
  const parts = [source.kind as string]
  if (source.kind !== '記事') parts.push(`全${source.sections.length}章`)
  if (toRead) parts.push(`読む${toRead}章のうち${read}章読了`)
  const undecided = count((s) => !s.level)
  const later = count((s) => s.level === 'later')
  if (undecided) parts.push(`未定${undecided}`)
  if (later) parts.push(`後で判断${later}`)
  return parts.join('・')
})
const focused = computed(() => source.sections.filter((s) => s.level === 'focus' && !s.readAt))
</script>

<template>
  <li class="source">
    <div class="about">
      <slot name="handle" />
      <BookCover :source="source" />
      <div class="name">
        <div class="no">{{ no }}</div>
        <h3><NuxtLink :to="`/sources/${source.id}`">{{ source.title }}</NuxtLink></h3>
        <div class="meta">{{ meta }}</div>
      </div>
    </div>
    <div class="levels">
      <LevelStrip :sections="source.sections" :current-id="currentId" />
      <ul v-if="map && focused.length" aria-label="これから重点的に読む章">
        <li v-for="s in focused" :key="s.id">
          <button type="button" @click="open(s)">{{ s.heading }}</button>
          <span v-if="s.link">{{ linkLabel(map, s) }}</span>
        </li>
      </ul>
      <div class="actions">
        <AppButton :to="`/sources/${source.id}`">章の一覧と濃淡</AppButton>
        <RemoveSource :source="source" />
      </div>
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
  background: var(--color-surface);
}

.about {
  display: flex;
  flex: 1 1 20rem;
  gap: var(--space-3);
  min-width: 0;
}

.name {
  min-width: 0;
}

.no {
  color: var(--color-primary);
  font-size: var(--text-xl);
  font-weight: 700;
  line-height: 1.2;
}

h3 {
  font-size: var(--text-lg);
  line-height: 1.45;
}

h3 a {
  color: inherit;
  text-decoration: none;
}

h3 a:hover {
  text-decoration: underline;
}

.meta {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.levels {
  display: grid;
  flex: 2 1 26rem;
  align-content: start;
  gap: var(--space-3);
  min-width: 0;
}

ul {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

li button {
  min-height: 2rem;
  padding: 0;
  border: 0;
  background: transparent;
  font-weight: 700;
  text-align: left;
}

li button:hover {
  text-decoration: underline;
}

li span {
  margin-left: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}

@media (max-width: 40rem) {
  .no {
    float: left;
    margin-right: var(--space-2);
    font-size: var(--text-lg);
    line-height: 1.45;
  }
}
</style>
