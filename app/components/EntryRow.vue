<script setup lang="ts">
import type { Entry } from '#shared/types/reading'

/** 書き留めた1件。済みにする、直す、削除する */
const { entry } = defineProps<{ entry: Entry }>()
const { send, notice } = useReadingMap()
const url = `/api/entries/${entry.id}`

const editing = ref(false)
const draft = ref('')
const parts = computed(() => splitLinks(entry.text))
const source = computed(() => asSource(entry.text))

function edit() {
  draft.value = entry.text
  editing.value = true
}

async function save() {
  if (await send(url, 'PATCH', { text: draft.value })) editing.value = false
}

async function remove() {
  if (!(await send(url, 'PATCH', { removed: true }))) return
  notice.value = {
    text: `${ENTRY_LABELS[entry.kind]}を削除しました。`,
    undo: () => send(url, 'PATCH', { removed: false }),
  }
}
</script>

<template>
  <li class="entry">
    <form v-if="editing" class="edit" @submit.prevent="save">
      <TextField v-model="draft" :label="`${ENTRY_LABELS[entry.kind]}を直す`" :rows="4" />
      <div class="actions">
        <AppButton type="submit">保存</AppButton>
        <AppButton variant="text" @click="editing = false">やめる</AppButton>
      </div>
    </form>
    <template v-else>
      <label v-if="entry.kind !== 'memo'" class="check">
        <input
          type="checkbox"
          :checked="entry.done"
          :aria-label="entry.text"
          @change="send(url, 'PATCH', { done: !entry.done })"
        />
      </label>
      <div class="body">
        <p class="text" :class="{ done: entry.done }">
          <template v-for="(part, i) in parts" :key="i">
            <a v-if="part.url" :href="part.text" target="_blank" rel="noreferrer">{{ part.text }}</a>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
        <slot />
        <div class="actions">
          <button type="button" @click="edit">直す</button>
          <NuxtLink
            v-if="entry.kind === 'material' && !entry.done"
            :to="{ path: '/sources/new', query: source }"
          >
            読書順に加える
          </NuxtLink>
          <button type="button" class="remove" @click="remove">削除</button>
        </div>
      </div>
    </template>
  </li>
</template>

<style scoped>
.entry {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-3) 0;
  border-top: 1px solid var(--color-border);
}

.edit {
  display: grid;
  flex: 1;
  gap: var(--space-2);
}

.check {
  display: grid;
  flex: none;
  place-items: center;
  align-self: start;
  width: 2rem;
  height: 1.75rem;
  cursor: pointer;
}

.check input {
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  accent-color: var(--color-primary);
}

.body {
  flex: 1;
  min-width: 0;
}

.text {
  white-space: pre-line;
}

.done {
  color: var(--color-text-muted);
  text-decoration: line-through;
}

a {
  color: var(--color-primary);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-5);
}

.body .actions > * {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  text-decoration: underline;
}

.body .actions .remove {
  color: var(--color-danger);
}
</style>
