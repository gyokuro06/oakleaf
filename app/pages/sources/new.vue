<script setup lang="ts">
import type { SourceKind } from '#shared/types/reading'

const { send } = useReadingMap()
const kinds: SourceKind[] = ['物理本', 'Kindle', 'PDF', '記事']
const kind = ref<SourceKind>('物理本')
const title = ref('')
const toc = ref('')
const url = ref('')
const headings = computed(() => toc.value.split('\n').filter((line) => line.trim()))

async function add() {
  const response = await send('/api/sources', 'POST', {
    kind: kind.value,
    title: title.value,
    url: url.value,
    headings: headings.value,
  })
  if (response) await navigateTo(`/sources/${response.id}`)
}
</script>

<template>
  <form class="form" @submit.prevent="add">
    <div>
      <AppButton variant="text" to="/">← 読書順に戻る</AppButton>
      <h2>本や記事を追加</h2>
    </div>
    <ChoiceGroup v-model="kind" label="種類" :options="kinds.map((k) => ({ value: k, label: k }))" />
    <TextField v-model="title" label="タイトル" />
    <TextField v-if="kind === '記事'" v-model="url" label="URL" placeholder="https://" />
    <div v-else>
      <TextField v-model="toc" label="目次（1行に1章）" :rows="10" />
      <p class="count">{{ headings.length }}章</p>
    </div>
    <AppButton variant="primary" type="submit">追加して濃淡を付ける</AppButton>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  gap: var(--space-5);
  max-width: 42rem;
  margin: 0 auto;
}

h2 {
  font-size: var(--text-2xl);
}

.count {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
</style>
