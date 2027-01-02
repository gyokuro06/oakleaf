<script setup lang="ts">
const { map, loaded, error, notice, justFinished, load } = useReadingMap()
const { openId } = useSectionActions()

const opened = computed(() => {
  for (const source of map.value?.sources ?? []) {
    const section = source.sections.find((s) => s.id === openId.value)
    if (section) return { source, section }
  }
  return null
})
const finished = computed(() => map.value?.sources.find((s) => s.id === justFinished.value))

// 前の画面の知らせを持ち越さない
useRouter().beforeEach(() => {
  error.value = ''
  notice.value = null
})

await load()
</script>

<template>
  <div>
    <AppHeader />
    <main class="main">
      <p v-if="error" role="alert" class="message error">{{ error }}</p>
      <p v-if="notice" role="status" class="message notice">
        {{ notice.text }}
        <button v-if="notice.undo" type="button" @click="notice.undo()">元に戻す</button>
      </p>

      <AppButton v-if="!loaded" @click="load">もう一度読み込む</AppButton>
      <PurposeForm v-else-if="!map" />
      <NuxtPage v-else />
    </main>
    <SectionDialog
      v-if="opened"
      :key="opened.section.id"
      :source="opened.source"
      :section="opened.section"
      @close="openId = null"
    />
    <FinishDialog v-else-if="map && finished" :map="map" :source="finished" @close="justFinished = null" />
  </div>
</template>

<style scoped>
.main {
  max-width: 70rem;
  margin: 0 auto;
  padding: var(--space-6) 5% calc(var(--space-8) * 2);
}

.message {
  position: sticky;
  top: var(--space-2);
  z-index: 1;
  margin-bottom: var(--space-5);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-weight: 700;
}

.error {
  border: 1px solid var(--color-accent);
  background: var(--color-surface-accent);
  color: var(--color-accent-text);
}

.notice {
  background: var(--color-surface-tint);
}

.notice button {
  min-height: 2rem;
  margin-left: var(--space-3);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-primary);
  font-weight: 700;
  text-decoration: underline;
}
</style>
