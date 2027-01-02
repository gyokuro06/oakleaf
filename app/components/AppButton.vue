<script setup lang="ts">
import { NuxtLink } from '#components'

/** toを渡すとリンク、渡さなければボタンになる */
const { variant = 'outline', to } = defineProps<{
  variant?: 'primary' | 'accent' | 'outline' | 'text'
  to?: string
}>()
</script>

<template>
  <component :is="to ? NuxtLink : 'button'" :to="to" :type="to ? undefined : 'button'" :class="['button', variant]">
    <slot />
  </component>
</template>

<style scoped>
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--size-tap);
  padding: var(--space-2) 1.25em;
  border: 1px solid transparent;
  border-radius: var(--radius-pill);
  font-weight: 700;
  text-decoration: none;
}

.primary {
  background: var(--color-header);
  color: var(--color-text-inverse);
}

.accent {
  background: var(--color-accent);
  color: var(--color-text-inverse);
}

.outline {
  border-color: var(--color-primary);
  background: var(--color-surface);
  color: var(--color-header);
}

.text {
  padding-inline: 0;
  background: transparent;
  color: var(--color-primary);
}

.button:disabled {
  opacity: 0.5;
}

@media (hover: hover) {
  .button:hover {
    text-decoration: underline;
  }
}
</style>
