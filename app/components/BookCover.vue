<script setup lang="ts">
import type { Source } from '#shared/types/reading'

/** 表紙。画像がない本や読み込めない画像は、題名入りの表紙で代える */
const { source } = defineProps<{ source: Pick<Source, 'title' | 'thumbnail'> }>()
const broken = ref(false)
watch(() => source.thumbnail, () => (broken.value = false))
</script>

<template>
  <div class="cover" aria-hidden="true">
    <img
      v-if="source.thumbnail && !broken"
      :src="source.thumbnail"
      alt=""
      referrerpolicy="no-referrer"
      @error="broken = true"
    />
    <span v-else>{{ source.title }}</span>
  </div>
</template>

<style scoped>
.cover {
  flex: none;
  align-self: start;
  width: 4.5rem;
  aspect-ratio: 0.7;
  border-radius: var(--radius-sm);
  background: var(--color-primary);
  box-shadow: var(--shadow-cover);
  overflow: hidden;
}

img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

span {
  display: -webkit-box;
  margin: var(--space-2);
  color: var(--color-text-inverse);
  font-size: var(--text-xs);
  font-weight: 700;
  line-height: 1.4;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 5;
}

@media (max-width: 40rem) {
  .cover {
    width: 3rem;
  }

  span {
    margin: var(--space-1);
    -webkit-line-clamp: 4;
  }
}
</style>
