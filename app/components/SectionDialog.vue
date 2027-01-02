<script setup lang="ts">
import type { Level, Section, Source } from '#shared/types/reading'

/** 1つの章の濃淡を決め、読んだ後の一言を残す */
const { source, section } = defineProps<{ source: Source; section: Section }>()
const emit = defineEmits<{ close: [] }>()
const { map, send, notice } = useReadingMap()
const { setLevel, setRead } = useSectionActions()

const level = computed<Level | null>({
  get: () => section.level,
  set: (value) => setLevel(section, value),
})
const question = computed(() => {
  const { link } = section
  return link?.role === 'question' ? map.value?.questions.find((q) => q.id === link.questionId) : undefined
})

// 書きかけのまま閉じても消えないよう、章ごとに残す
const empty = () => ({ text: '', locator: '', newQuestion: '' })
const draft = useState(`draft-${section.id}`, empty)
const answerable = ref<boolean | null>(false)
watch(question, (q) => (answerable.value = q?.answerable ?? false), { immediate: true })

async function record() {
  const added = draft.value.newQuestion.trim()
  const body = question.value
    ? { ...draft.value, answerable: answerable.value }
    : { newQuestion: draft.value.newQuestion }
  if (!(await send(`/api/sections/${section.id}/record`, 'POST', body))) return
  draft.value = empty()
  emit('close')
  notice.value = { text: `「${section.heading}」を記録しました。${added ? '新しい問いも追加しました。' : ''}` }
}

async function toggleRead() {
  if (await setRead(section, !section.readAt)) emit('close')
}
</script>

<template>
  <AppDialog :label="section.heading" @close="emit('close')">
    <div class="body">
      <div>
        <h2>{{ section.heading }}</h2>
        <NuxtLink :to="`/sources/${source.id}`" @click="emit('close')">{{ source.title }}の章一覧へ</NuxtLink>
      </div>
      <NoticeMessage />
      <ChoiceGroup
        v-model="level"
        label="濃淡"
        :options="LEVELS.map((value) => ({ value, label: LEVEL_LABELS[value] }))"
      />
      <SectionEntries :section="section" />
      <form v-if="section.level === 'focus' || section.level === 'skim' || section.readAt" class="finish" @submit.prevent="record">
        <h3>読み終えたら</h3>
        <template v-if="section.level === 'focus'">
          <LinkPicker :section="section" />
          <div v-if="question" class="answer">
            <TextField v-model="draft.text" :label="question.text" :rows="3" placeholder="今の自分の言葉で、一言だけ" />
            <TextField v-model="draft.locator" label="ページや位置（任意）" placeholder="例: p.42、位置No.1203" />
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
            v-model="draft.newQuestion"
            label="新しく浮かんだ問い（任意）"
            placeholder="例: 正規化しすぎると何が困る？"
          />
          <AppButton variant="accent" type="submit">{{ section.readAt ? 'もう一度記録する' : '記録して読了にする' }}</AppButton>
        </template>
        <AppButton v-if="section.readAt || section.level === 'skim'" @click="toggleRead">
          {{ section.readAt ? '未読に戻す' : '読んだ' }}
        </AppButton>
      </form>
    </div>
  </AppDialog>
</template>

<style scoped>
.body {
  display: grid;
  gap: var(--space-5);
}

.finish {
  display: grid;
  gap: var(--space-4);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border-strong);
}

h3 {
  font-size: var(--text-lg);
}

h2 {
  font-size: var(--text-xl);
  line-height: 1.35;
}

a {
  color: var(--color-primary);
}

.answer {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-surface-tint);
}
</style>
