<script setup lang="ts">
import type { ReadingMap, Source } from '#shared/types/reading'

/** 読み終えた本を、表紙を見せて並べる棚 */
defineProps<{ map: ReadingMap; sources: Source[] }>()
const date = (source: Source) =>
  new Date(finishedAt(source)).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' })
</script>

<template>
  <section>
    <h2>読み終えた本 <span>{{ sources.length }}冊</span></h2>
    <ul>
      <li v-for="source in sources" :key="source.id">
        <NuxtLink :to="`/sources/${source.id}`">
          <div class="stand">
            <BookCover :source="source" class="cover" />
            <span class="badge"><LeafIcon />読了</span>
          </div>
          <b>{{ source.title }}</b>
          <span class="meta">{{ date(source) }}・一言{{ noteCount(map, source) }}件</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
section {
  padding: var(--space-5) var(--space-6);
  border-radius: var(--radius-lg);
  background: var(--color-surface-tint);
}

h2 {
  font-size: var(--text-xl);
}

h2 span {
  color: var(--color-primary);
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
  gap: var(--space-5);
  margin: var(--space-4) 0 0;
  padding: 0;
  list-style: none;
}

a {
  display: grid;
  justify-items: start;
  gap: var(--space-1);
  color: inherit;
  line-height: 1.4;
  text-decoration: none;
}

a:hover b {
  text-decoration: underline;
}

.stand {
  position: relative;
  margin-bottom: var(--space-3);
}

.cover {
  width: 7rem;
}

.badge {
  position: absolute;
  right: calc(var(--space-3) * -1);
  bottom: calc(var(--space-2) * -1);
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: var(--color-text-inverse);
  font-size: var(--text-sm);
  font-weight: 700;
}

.meta {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

@media (max-width: 40rem) {
  ul {
    grid-template-columns: repeat(auto-fill, minmax(5.5rem, 1fr));
  }

  .stand .cover {
    width: 4.5rem;
  }

  .badge {
    padding: 0 var(--space-2);
  }
}
</style>
