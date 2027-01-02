<script setup lang="ts">
import type { EntryKind, Section } from '#shared/types/reading'

/** 章を読みながら、メモ・ToDo・後で読む資料を書き留める */
const { section } = defineProps<{ section: Section }>()
const { send } = useReadingMap()

const FIELDS: Record<EntryKind, { label: string; placeholder: string }> = {
  memo: { label: '気づきや要点', placeholder: '例: ORDER BYを速くするには、データを小さくするかINDEXを使う（p.119）' },
  todo: { label: '調べること、試すこと', placeholder: '例: 現場のMySQLのバージョンを確認する' },
  material: { label: '資料のURLか題名', placeholder: 'https://' },
}

// 書きかけのまま閉じても消えないよう、章ごとに残す
const draft = useState(`entry-${section.id}`, () => ({ kind: 'memo' as EntryKind, text: '' }))
const adding = ref(false)
const groups = computed(() =>
  ENTRY_KINDS.map((kind) => ({ kind, entries: section.entries.filter((e) => e.kind === kind) })).filter(
    (g) => g.entries.length,
  ),
)

async function add() {
  if (adding.value || !draft.value.text.trim()) return
  adding.value = true
  if (await send(`/api/sections/${section.id}/entries`, 'POST', draft.value)) draft.value.text = ''
  adding.value = false
}
</script>

<template>
  <section class="entries">
    <h3>読みながら</h3>
    <form class="form" @submit.prevent="add" @keydown.meta.enter.prevent="add" @keydown.ctrl.enter.prevent="add">
      <ChoiceGroup
        v-model="draft.kind"
        label="書き留める種類"
        :options="ENTRY_KINDS.map((value) => ({ value, label: ENTRY_LABELS[value] }))"
      />
      <TextField
        v-model="draft.text"
        :label="FIELDS[draft.kind].label"
        :rows="2"
        :placeholder="FIELDS[draft.kind].placeholder"
      />
      <AppButton type="submit" :disabled="adding || !draft.text.trim()">
        {{ adding ? '追加中…' : '追加' }}
      </AppButton>
    </form>
    <div v-for="group in groups" :key="group.kind">
      <h4>{{ ENTRY_LABELS[group.kind] }}</h4>
      <ul>
        <EntryRow v-for="entry in group.entries" :key="entry.id" :entry="entry" />
      </ul>
    </div>
  </section>
</template>

<style scoped>
.entries,
.form {
  display: grid;
  gap: var(--space-3);
}

.entries {
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border-strong);
}

.form > :last-child {
  justify-self: end;
}

h3 {
  font-size: var(--text-lg);
}

h4 {
  margin: 0;
  font-size: var(--text-md);
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
