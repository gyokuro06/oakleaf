<script setup lang="ts">
import type { Question, ReadingMap } from '#shared/types/reading'

/** 1つの問いに、渡された範囲の本から集まった答えとこれから読む箇所 */
const { question, map } = defineProps<{
  question: Question
  map: ReadingMap
  /** どの本かも出す */
  withSource?: boolean
}>()
const { send } = useReadingMap()

const planned = computed(() => plannedFor(map, question.id))
const toggle = () => send(`/api/questions/${question.id}`, 'PATCH', { answerable: !question.answerable })
</script>

<template>
  <article class="question">
    <div class="ask">
      <h3>{{ question.text }}</h3>
      <AppButton :variant="question.answerable ? 'primary' : 'outline'" :aria-pressed="question.answerable" @click="toggle">
        {{ question.answerable ? '答えられる' : 'まだ途中' }}
      </AppButton>
    </div>
    <div class="knowledge">
      <div v-for="note in question.notes" :key="note.id">
        <p class="note">{{ note.text }}</p>
        <p class="ref">{{ withSource ? note.sourceTitle : '' }}「{{ note.heading }}」{{ note.locator }}</p>
      </div>
      <p v-if="planned.length" class="planned">
        これから読む: {{ planned.map((p) => `${withSource ? p.source.title : ''}「${p.section.heading}」`).join('、') }}
      </p>
      <p v-else-if="!question.notes.length" class="planned">読む箇所がまだありません</p>
    </div>
  </article>
</template>

<style scoped>
.question {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-8);
  padding: var(--space-5) 0;
  border-top: 1px solid var(--color-border);
}

.ask {
  display: grid;
  flex: 1 1 18rem;
  align-content: start;
  justify-items: start;
  gap: var(--space-2);
  min-width: 0;
}

h3 {
  font-size: var(--text-lg);
  line-height: 1.45;
}

.knowledge {
  display: grid;
  flex: 2 1 26rem;
  align-content: start;
  gap: var(--space-4);
  min-width: 0;
}

.note {
  white-space: pre-line;
}

.ref {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.planned {
  font-size: var(--text-sm);
  font-weight: 500;
}

@media (max-width: 40rem) {
  .ask {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }
}
</style>
