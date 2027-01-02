<script setup lang="ts">
const { map } = useReadingMap()
const route = useRoute()
const editing = ref(false)

const answerable = computed(() => map.value?.questions.filter((q) => q.answerable).length ?? 0)
const pages = [
  { to: '/', label: '読書順' },
  { to: '/questions', label: '問い' },
  { to: '/notes', label: 'メモ' },
]
// 本の画面は読書順の続きとして扱う
const current = computed(() => pages.find((p) => p.to === route.path) ?? pages[0])
</script>

<template>
  <header class="header" :class="{ sub: route.path !== '/' }">
    <div class="inner">
      <div class="row">
        <span class="brand">oakleaf</span>
        <nav v-if="map" aria-label="画面" class="nav">
          <NuxtLink v-for="page in pages" :key="page.to" :to="page.to" :class="{ on: page === current }">
            {{ page.label }}
          </NuxtLink>
        </nav>
      </div>
      <PurposeForm v-if="map && editing" @saved="editing = false" />
      <div v-else-if="map" class="row overview">
        <div class="purpose">
          <div class="caption">
            目的
            <button type="button" class="edit" @click="editing = true">書き直す</button>
          </div>
          <h1>{{ map.purpose.text }}</h1>
        </div>
        <div v-if="map.questions.length" class="progress">
          <div>{{ map.questions.length }}つの問いのうち、{{ answerable }}つに答えられる</div>
          <div aria-hidden="true" class="bars">
            <span v-for="q in map.questions" :key="q.id" :class="{ on: q.answerable }" />
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  padding: var(--space-5) 5%;
  background: var(--color-header);
  color: var(--color-text-inverse);
}

.inner {
  display: grid;
  gap: var(--space-4);
  max-width: 70rem;
  margin: 0 auto;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-8);
}

.brand {
  font-size: var(--text-lg);
  font-weight: 700;
}

.nav {
  display: flex;
  gap: var(--space-1);
}

.nav a {
  display: inline-flex;
  align-items: center;
  min-height: var(--size-tap);
  padding: 0 1.1em;
  border-radius: var(--radius-pill);
  color: inherit;
  font-weight: 700;
  text-decoration: none;
}

.nav a.on {
  background: var(--color-surface);
  color: var(--color-header);
}

.purpose {
  flex: 1 1 20rem;
  min-width: 0;
}

.caption {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-header-muted);
  font-size: var(--text-sm);
}

.edit {
  min-height: var(--size-tap);
  padding: 0;
  border: 0;
  background: transparent;
  text-decoration: underline;
}

h1 {
  font-size: var(--text-2xl);
  line-height: 1.35;
}

.progress {
  flex: 0 1 18rem;
  font-weight: 700;
}

.bars {
  display: flex;
  gap: var(--space-1);
  margin-top: var(--space-2);
}

.bars span {
  flex: 1 1 0;
  height: 0.625rem;
  border-radius: var(--radius-pill);
  background: var(--color-progress-off);
}

.bars .on {
  background: var(--color-progress-on);
}

/* 狭い画面では、目的と進み具合は最初の画面だけに出し、本題をすぐ見せる */
@media (max-width: 40rem) {
  .header {
    padding-block: var(--space-3);
  }

  .sub .overview {
    display: none;
  }
}

@media (max-width: 40rem) {
  .bars span {
    height: 0.375rem;
  }

  .edit {
    min-height: 1.75rem;
  }
}
</style>
