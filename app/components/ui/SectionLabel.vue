<script setup lang="ts">
defineProps<{ number: string }>()
</script>

<template>
  <p class="section-label">
    <span class="section-label__number">{{ number }}</span>
    <slot />
  </p>
</template>

<style scoped>
.section-label,
.section-label__number {
  display: flex;
  align-items: center;
  gap: 14px;
}

.section-label {
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-gold-text);
}

.section-label__number {
  font-variant-numeric: tabular-nums;
}

.section-label__number::after {
  content: '';
  width: 28px;
  height: 1px;
  background: currentColor;
  opacity: 0.6;
}
</style>
