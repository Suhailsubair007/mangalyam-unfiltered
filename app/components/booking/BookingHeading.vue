<script setup lang="ts">
/** Takes focus when its step appears, so screen readers announce the change. */
const heading = useTemplateRef('heading')
onMounted(() => heading.value?.focus())
</script>

<template>
  <h3 ref="heading" tabindex="-1" class="booking-heading"><slot /></h3>
</template>

<style scoped>
.booking-heading {
  font-family: var(--font-serif);
  font-size: 2rem;
  font-weight: 500;
  line-height: 1.15;
  color: var(--color-burgundy);
  text-wrap: balance;
}

.booking-heading:focus {
  outline: none;
  box-shadow: none;
}

@media (max-width: 759px) {
  .booking-heading {
    font-size: 1.7rem;
  }
}
</style>
