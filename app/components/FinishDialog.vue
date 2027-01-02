<script setup lang="ts">
import type { ReadingMap, Source } from '#shared/types/reading'

/** 1冊を読み終えた瞬間のお祝いと、手に入れたものの振り返り */
const { map, source } = defineProps<{ map: ReadingMap; source: Source }>()
const emit = defineEmits<{ close: [] }>()

const count = (level: string) => source.sections.filter((s) => s.level === level && s.readAt).length
const answerable = computed(() => map.questions.filter((q) => q.answerable).length)
const finished = computed(() => map.sources.filter(isFinished).length)
const next = computed(() => findNext(map))
</script>

<template>
  <AppDialog label="読み終わりました" @close="emit('close')">
    <div class="body">
      <div aria-hidden="true" class="leaves">
        <LeafIcon v-for="n in 14" :key="n" :style="{ '--n': n }" />
      </div>
      <BookCover :source="source" class="cover" />
      <div>
        <p class="caption">この目的で{{ finished }}冊目</p>
        <h2>「{{ source.title }}」を読み終えました！</h2>
      </div>
      <dl>
        <div><dt>重点で読んだ</dt><dd>{{ count('focus') }}章</dd></div>
        <div><dt>流し読み</dt><dd>{{ count('skim') }}章</dd></div>
        <div><dt>残した一言</dt><dd>{{ noteCount(map, source) }}件</dd></div>
      </dl>
      <p v-if="map.questions.length">{{ map.questions.length }}つの問いのうち、{{ answerable }}つに答えられます。</p>
      <p v-if="next">次は「{{ next.source.title }}」です。</p>
      <AppButton variant="accent" @click="emit('close')">{{ next ? '次へ進む' : '閉じる' }}</AppButton>
    </div>
  </AppDialog>
</template>

<style scoped>
.body {
  display: grid;
  justify-items: center;
  gap: var(--space-4);
  text-align: center;
}

.cover {
  width: 9rem;
}

.caption {
  color: var(--color-accent-text);
  font-weight: 700;
}

h2 {
  font-size: var(--text-2xl);
  line-height: 1.4;
}

dl {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3) var(--space-8);
  margin: 0;
}

dt {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

dd {
  margin: 0;
  font-size: var(--text-xl);
  font-weight: 700;
}

.leaves {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.leaves > * {
  position: absolute;
  top: -2rem;
  left: calc(var(--n) * 7% - 4%);
  width: 1.5rem;
  height: 1.5rem;
  color: var(--color-progress-on);
  opacity: 0;
  animation: fall 2.8s ease-in calc(mod(var(--n) * 5, 14) * 0.12s) both;
}

.leaves > :nth-child(3n) {
  color: var(--color-current);
}

@keyframes fall {
  0% {
    opacity: 1;
    transform: rotate(0deg);
  }

  80% {
    opacity: 1;
  }

  100% {
    opacity: 0;
    transform: translate(2rem, 34rem) rotate(320deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .leaves {
    display: none;
  }
}

@media (max-width: 40rem) {
  .body .cover {
    width: 6rem;
  }
}
</style>
