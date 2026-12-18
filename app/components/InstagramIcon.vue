<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 18 })
</script>

<template>
  <!-- Simple outline glyph: rounded frame, lens, flash dot. Inherits the link colour. -->
  <svg
    class="ig-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="3.25" y="3.25" width="17.5" height="17.5" rx="5.25" />
    <circle cx="12" cy="12" r="4.1" />
    <circle cx="17.3" cy="6.7" r="0.7" fill="currentColor" stroke-width="1" />
  </svg>
</template>

<style scoped>
.ig-icon {
  flex: none;
  display: inline-block;
}
</style>
