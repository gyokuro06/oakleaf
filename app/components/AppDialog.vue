<script setup lang="ts">
/** 開いた状態で現れるダイアログ。閉じ方はEscと閉じるボタン */
defineProps<{ label: string }>()
const emit = defineEmits<{ close: [] }>()
const { error } = useReadingMap()
const dialog = useTemplateRef('dialog')
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" :aria-label="label" @close="emit('close')">
    <button type="button" class="close" aria-label="閉じる" @click="dialog?.close()">
      <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16" /></svg>
    </button>
    <!-- 画面上部のエラーはダイアログの裏に隠れるので、ここにも出す -->
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <slot />
  </dialog>
</template>

<style scoped>
dialog {
  width: min(40rem, 100% - var(--space-6));
  max-height: calc(100dvh - var(--space-8));
  /* 上は閉じるボタンの分を空ける */
  padding: calc(var(--size-tap) + var(--space-2)) var(--space-6) var(--space-6);
  border: 0;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  overflow: auto;
}

dialog::backdrop {
  background: var(--color-backdrop);
}

.close {
  display: grid;
  place-items: center;
  position: absolute;
  top: var(--space-1);
  right: var(--space-1);
  width: var(--size-tap);
  height: var(--size-tap);
  border: 0;
  background: transparent;
}

svg {
  width: 1.25rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

.error {
  margin-bottom: var(--space-4);
  color: var(--color-accent-text);
  font-weight: 700;
}

/* 狭い画面では、親指が届くよう下から出す */
@media (max-width: 40rem) {
  dialog {
    width: 100%;
    max-width: none;
    margin-bottom: 0;
    padding-inline: var(--space-5);
    padding-bottom: calc(var(--space-6) + env(safe-area-inset-bottom));
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }
}
</style>
