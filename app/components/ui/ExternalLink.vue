<script setup lang="ts">
import { newTabLabel } from '~/data/layout'

defineProps<{ href: string }>()
</script>

<template>
  <a :href="href" target="_blank" rel="noopener noreferrer">
    <slot />
    <span class="visually-hidden">{{ newTabLabel }}</span>
  </a>
</template>
