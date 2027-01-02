<script setup lang="ts">
import type { SourceKind } from '#shared/types/reading'

const { send, preview, error } = useReadingMap()
const kinds: SourceKind[] = ['物理本', 'Kindle', 'PDF', '記事']
// 「後で読む」から来たときは、書き留めた題名とURLを入れておく
const { query } = useRoute()
const given = (value: unknown) => (typeof value === 'string' ? value : '')
const kind = ref<SourceKind>(query.url ? '記事' : '物理本')
const title = ref(given(query.title))
const toc = ref('')
const url = ref(given(query.url))
const thumbnail = ref('')
const fetching = ref(false)
const found = ref('')
const headings = computed(() => toc.value.split('\n').filter((line) => line.trim()))

/** 取れたものだけを埋める。取れなかった欄は入力済みの内容を残す */
async function fill() {
  found.value = ''
  fetching.value = true
  const result = await preview(url.value)
  fetching.value = false
  thumbnail.value = result?.thumbnail ?? ''
  if (!result) return
  if (result.title) title.value = result.title
  const gotToc = kind.value !== '記事' && result.headings.length > 0
  if (gotToc) toc.value = result.headings.join('\n')
  const parts = [result.title && '題名', result.thumbnail && '表紙', gotToc && `目次${result.headings.length}章`]
  found.value = `${parts.filter(Boolean).join('、')}を取得しました。`
  if (kind.value !== '記事' && !gotToc) found.value += '目次は見つからなかったので、貼り付けてください。'
}

async function add() {
  const response = await send('/api/sources', 'POST', {
    kind: kind.value,
    title: title.value,
    url: url.value,
    thumbnail: thumbnail.value,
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
    <div class="link">
      <TextField
        v-model="url"
        :label="kind === '記事' ? 'URL' : 'リンク（任意。出版社の紹介ページなど）'"
        placeholder="https://"
      />
      <AppButton :disabled="fetching || !url.trim()" @click="fill">
        {{ fetching ? '取得中…' : 'リンクから埋める' }}
      </AppButton>
      <p v-if="found && !error" role="status">{{ found }}</p>
    </div>
    <div class="title">
      <BookCover v-if="title || thumbnail" :source="{ title, thumbnail }" />
      <TextField v-model="title" label="タイトル" />
    </div>
    <div v-if="kind !== '記事'">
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

.link {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: var(--space-2) var(--space-3);
}

.link > :first-child,
.title > :last-child {
  flex: 1 1 14rem;
}

.link p {
  flex-basis: 100%;
}

.title {
  display: flex;
  align-items: end;
  gap: var(--space-4);
}

.count {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
</style>
