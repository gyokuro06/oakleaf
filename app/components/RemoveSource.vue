<script setup lang="ts">
import type { Source } from '#shared/types/reading'

/** 本や記事を削除する。直後なら元に戻せるので確認は挟まない */
const { source } = defineProps<{ source: Source }>()
const { send, notice } = useReadingMap()

async function remove() {
  const url = `/api/sources/${source.id}/removed`
  const { title } = source
  if (!(await send(url, 'PUT', { removed: true }))) return
  await navigateTo('/')
  notice.value = {
    text: `「${title}」を、残した一言ごと削除しました。`,
    undo: () => send(url, 'PUT', { removed: false }),
  }
}
</script>

<template>
  <AppButton variant="text" :aria-label="`${source.title}を削除`" @click="remove">削除</AppButton>
</template>
