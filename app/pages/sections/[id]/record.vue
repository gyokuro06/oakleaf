<script setup lang="ts">
const { map, send, notice } = useReadingMap()
const sectionId = Number(useRoute().params.id)

const source = computed(() => map.value?.sources.find((s) => s.sections.some((x) => x.id === sectionId)))
const section = computed(() => source.value?.sections.find((s) => s.id === sectionId))
const question = computed(() => {
  const link = section.value?.link
  return link?.role === 'question' ? map.value?.questions.find((q) => q.id === link.questionId) : undefined
})

const text = ref('')
const answerable = ref<boolean | null>(question.value?.answerable ?? false)
const newQuestion = ref('')
const locator = ref('')

async function save() {
  const heading = section.value?.heading
  const added = newQuestion.value.trim()
  const response = await send(`/api/sections/${sectionId}/record`, 'POST', {
    text: text.value,
    newQuestion: newQuestion.value,
    locator: locator.value,
    ...(question.value && { answerable: answerable.value }),
  })
  if (!response) return
  await navigateTo('/')
  notice.value = `「${heading}」を記録しました。${added ? '新しい問いも追加しました。' : ''}`
}
</script>

<template>
  <p v-if="!source || !section">この章は見つかりません。</p>
  <form v-else class="form" @submit.prevent="save">
    <div>
      <AppButton variant="text" to="/">← 記録せずに戻る</AppButton>
      <h2>{{ section.heading }}</h2>
      <p class="meta">{{ source.title }}（{{ source.kind }}）</p>
    </div>
    <div v-if="question" class="answer">
      <TextField v-model="text" :label="question.text" :rows="3" placeholder="今の自分の言葉で、一言だけ" />
      <TextField v-model="locator" label="ページや位置（任意）" placeholder="例: p.42、位置No.1203" />
      <ChoiceGroup
        v-model="answerable"
        label="この問いに答えられるか"
        :options="[
          { value: false, label: 'まだ途中' },
          { value: true, label: '答えられる' },
        ]"
      />
    </div>
    <TextField
      v-model="newQuestion"
      :label="question ? '新しく気になったこと（任意）' : '読んでみて、どんな問いが浮かんだ？（任意）'"
      placeholder="例: 正規化しすぎると何が困る？"
    />
    <AppButton variant="accent" type="submit">記録して次へ</AppButton>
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
  line-height: 1.35;
}

.meta {
  color: var(--color-text-muted);
}

.answer {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-surface-tint);
}
</style>
