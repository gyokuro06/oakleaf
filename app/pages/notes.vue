<script setup lang="ts">
/** 目的に対して書き留めたものを、本をまたいで見渡す */
const { map } = useReadingMap()
</script>

<template>
  <section v-if="map" class="page">
    <h2>メモ</h2>
    <NotesByKind :map="map" with-source />
  </section>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-4);
  max-width: 46rem;
}

h2 {
  font-size: var(--text-xl);
}
</style>
