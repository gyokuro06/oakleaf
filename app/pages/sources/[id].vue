<script setup lang="ts">
const { map } = useReadingMap()
const route = useRoute()
const source = computed(() => map.value?.sources.find((s) => s.id === Number(route.params.id)))
const entryCount = computed(() => source.value?.sections.flatMap((s) => s.entries).length ?? 0)
</script>

<template>
  <section>
    <AppButton variant="text" to="/">← 読書順に戻る</AppButton>
    <p v-if="!source">この本や記事は見つかりません。</p>
    <template v-else>
      <div class="about">
        <BookCover :source="source" />
        <div class="name">
          <h2>{{ source.title }}</h2>
          <p class="meta">
            {{ source.kind }}
            <template v-if="isFinished(source)">・読了</template>
            <a v-if="source.url" :href="source.url" target="_blank" rel="noreferrer">リンクを開く</a>
          </p>
          <NuxtLink v-if="entryCount" :to="`/notes#book-${source.id}`" class="notes">
            この本のメモやToDo {{ entryCount }}件
          </NuxtLink>
          <CoverForm v-if="!source.thumbnail" :key="source.id" :source="source" />
        </div>
      </div>
      <LevelStrip :sections="source.sections" class="strip" />
      <BulkLevels :sections="source.sections" />
      <ol>
        <SectionRow v-for="s in source.sections" :key="s.id" :section="s" />
      </ol>
      <RemoveSource :source="source" />
    </template>
  </section>
</template>

<style scoped>
.about {
  display: flex;
  gap: var(--space-4);
}

.name {
  flex: 1;
  min-width: 0;
}

h2 {
  font-size: var(--text-2xl);
  line-height: 1.35;
}

.meta {
  color: var(--color-text-muted);
}

.meta a {
  margin-left: var(--space-2);
  color: var(--color-primary);
}

.notes {
  color: var(--color-primary);
  font-weight: 700;
}

.strip {
  margin: var(--space-4) 0 var(--space-5);
}

ol {
  container-type: inline-size;
  margin: var(--space-4) 0;
  padding: 0;
  border-bottom: 1px solid var(--color-border);
  list-style: none;
}
</style>
