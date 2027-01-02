<script setup lang="ts">
const { map } = useReadingMap()
const route = useRoute()
const source = computed(() => map.value?.sources.find((s) => s.id === Number(route.params.id)))
</script>

<template>
  <section>
    <AppButton variant="text" to="/">← 読書順に戻る</AppButton>
    <p v-if="!source">この本や記事は見つかりません。</p>
    <template v-else>
      <h2>{{ source.title }}</h2>
      <p class="meta">
        {{ source.kind }}
        <a v-if="source.url" :href="source.url" target="_blank" rel="noreferrer">記事を開く</a>
      </p>
      <LevelStrip :sections="source.sections" class="strip" />
      <ol>
        <SectionRow v-for="s in source.sections" :key="s.id" :section="s" />
      </ol>
    </template>
  </section>
</template>

<style scoped>
h2 {
  font-size: var(--text-2xl);
  line-height: 1.35;
}

.meta {
  color: var(--color-text-muted);
}

.meta a {
  color: var(--color-primary);
}

.strip {
  margin: var(--space-4) 0 var(--space-5);
}

ol {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
