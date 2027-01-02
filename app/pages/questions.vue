<script setup lang="ts">
const { map, send } = useReadingMap()
const text = ref('')

async function add() {
  if (await send('/api/questions', 'POST', { text: text.value })) text.value = ''
}
</script>

<template>
  <section v-if="map">
    <h2>問い</h2>
    <p v-if="!map.questions.length" class="empty">
      まだ思いつかなければ、土台の章を読んでからで大丈夫です。
    </p>
    <QuestionRow v-for="q in map.questions" :key="q.id" :question="q" :map="map" with-source />
    <form class="form" @submit.prevent="add">
      <TextField v-model="text" label="問いを追加" placeholder="読んでいて気になったこと" />
      <AppButton variant="primary" type="submit">追加</AppButton>
    </form>
  </section>
</template>

<style scoped>
h2 {
  margin-bottom: var(--space-3);
  font-size: var(--text-xl);
}

.empty {
  margin-bottom: var(--space-4);
}

.form {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: var(--space-3);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border);
}

.form > :first-child {
  flex: 1 1 18rem;
}
</style>
