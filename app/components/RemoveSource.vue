<script setup lang="ts">
import type { Source } from '#shared/types/reading'

/** 本や記事を、確認してから削除する */
const { source } = defineProps<{ source: Source }>()
const { map, send, notice } = useReadingMap()
const confirming = ref(false)

const losses = computed(() => {
  const read = source.sections.filter((s) => s.readAt).length
  const notes = map.value ? noteCount(map.value, source) : 0
  const entries = source.sections.flatMap((s) => s.entries).length
  return [read && `読了の記録${read}章分`, notes && `一言${notes}件`, entries && `メモやToDo${entries}件`]
    .filter(Boolean)
    .join('、')
})

async function remove() {
  const url = `/api/sources/${source.id}/removed`
  const { title } = source
  if (!(await send(url, 'PUT', { removed: true }))) return
  await navigateTo('/')
  notice.value = {
    text: `「${title}」を削除しました。`,
    undo: () => send(url, 'PUT', { removed: false }),
  }
}
</script>

<template>
  <AppButton variant="danger" :aria-label="`${source.title}を削除`" @click="confirming = true">
    <TrashIcon />削除
  </AppButton>
  <AppDialog v-if="confirming" label="削除の確認" @close="confirming = false">
    <div class="body">
      <h2>「{{ source.title }}」を削除しますか？</h2>
      <p>付けた濃淡{{ losses && `、${losses}` }}も一緒に消えます。</p>
      <div class="actions">
        <AppButton @click="confirming = false">やめる</AppButton>
        <AppButton variant="danger-fill" @click="remove"><TrashIcon />削除する</AppButton>
      </div>
    </div>
  </AppDialog>
</template>

<style scoped>
.body {
  display: grid;
  gap: var(--space-4);
}

h2 {
  font-size: var(--text-xl);
  line-height: 1.4;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-3);
}
</style>
