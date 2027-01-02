<script setup lang="ts">
import type { Source } from '#shared/types/reading'

/** 登録済みの本に、リンク先から表紙を付ける */
const { source } = defineProps<{ source: Source }>()
const { send } = useReadingMap()
const url = ref(source.url ?? '')
const busy = ref(false)

async function save() {
  busy.value = true
  await send(`/api/sources/${source.id}/cover`, 'PUT', { url: url.value })
  busy.value = false
}
</script>

<template>
  <details>
    <summary>リンクから表紙を付ける</summary>
    <form @submit.prevent="save">
      <TextField v-model="url" label="出版社などの紹介ページ" placeholder="https://" />
      <AppButton type="submit" :disabled="busy">{{ busy ? '取得中…' : '取得' }}</AppButton>
    </form>
  </details>
</template>

<style scoped>
summary {
  min-height: var(--size-tap);
  align-content: center;
  color: var(--color-primary);
  font-weight: 700;
  cursor: pointer;
}

form {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: var(--space-3);
}

form > :first-child {
  flex: 1 1 16rem;
}
</style>
