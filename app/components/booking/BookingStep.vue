<script setup lang="ts">
/** Layout shared by the booking steps: a scrolling body above a fixed action bar. */
withDefaults(defineProps<{ heading: string; as?: 'div' | 'form' }>(), { as: 'div' })
defineSlots<{ default(): unknown; status(): unknown; action(): unknown }>()
</script>

<template>
  <component :is="as" class="step">
    <div class="step__body">
      <BookingHeading>{{ heading }}</BookingHeading>
      <slot />
    </div>
    <div class="step__footer">
      <p class="step__status" role="status"><slot name="status" /></p>
      <slot name="action" />
    </div>
  </component>
</template>

<style scoped>
.step {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.step__body {
  flex: 1;
  min-height: 0;
  padding: 8px 36px 20px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.step__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 16px 36px;
  border-top: 1px solid var(--color-border);
}

.step__footer :deep(.btn) {
  flex: none;
}

.step__status {
  font-size: 0.92rem;
  line-height: 1.4;
  color: var(--color-text-muted);
}

@media (max-width: 759px) {
  .step__body {
    padding: 4px 20px 16px;
  }

  .step__footer {
    gap: 14px;
    padding: 12px 20px max(12px, env(safe-area-inset-bottom));
  }

  .step__footer :deep(.btn) {
    padding-inline: 20px;
  }
}
</style>
