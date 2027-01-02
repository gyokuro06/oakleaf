<script setup lang="ts">
import type { Section } from '#shared/types/reading'

/** 重点は記録画面へ進み、流す章は押すだけで読了にする */
const { section, variant = 'outline' } = defineProps<{ section: Section; variant?: 'accent' | 'outline' }>()
const { send, notice } = useReadingMap()

async function markRead() {
  if (await send(`/api/sections/${section.id}/read`, 'POST')) {
    notice.value = `「${section.heading}」を読んだことにしました。`
  }
}
</script>

<template>
  <AppButton v-if="section.level === 'focus'" :variant="variant" :to="`/sections/${section.id}/record`">
    {{ section.readAt ? 'もう一度記録する' : '読んだ' }}
  </AppButton>
  <span v-else-if="section.readAt">読了</span>
  <AppButton v-else :variant="variant" @click="markRead">読んだ</AppButton>
</template>
