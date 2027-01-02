<script setup lang="ts">
const { map, loaded, error, notice, load } = useReadingMap()

// 前の画面の知らせを持ち越さない
useRouter().beforeEach(() => {
  error.value = ''
  notice.value = ''
})

await load()
</script>

<template>
  <div>
    <AppHeader />
    <main class="main">
      <p v-if="error" role="alert" class="message error">{{ error }}</p>
      <p v-if="notice" role="status" class="message notice">{{ notice }}</p>

      <AppButton v-if="!loaded" @click="load">もう一度読み込む</AppButton>
      <PurposeForm v-else-if="!map" />
      <NuxtPage v-else />
    </main>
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
</style>
