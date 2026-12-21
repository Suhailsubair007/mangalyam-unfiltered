<script setup lang="ts">
import { bookingLink } from '~/data/layout'

/** Opens the booking window. */
withDefaults(defineProps<{ label?: string; arrow?: boolean }>(), { label: bookingLink.label })
</script>

<template>
  <a :href="bookingLink.href" aria-haspopup="dialog">
    {{ label }}
    <span v-if="arrow" class="btn__arrow" aria-hidden="true">→</span>
  </a>
</template>
