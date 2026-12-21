<script setup lang="ts">
import { site } from '~/data/site'

withDefaults(defineProps<{ size?: number }>(), { size: 48 })
</script>

<template>
  <span class="brand" :style="{ '--brand-size': `${size}px` }">
    <NuxtImg
      :src="site.logo"
      alt=""
      class="brand__logo"
      :width="size"
      :height="size"
      densities="x1 x2 x3"
      format="webp"
    />
    <span class="brand__divider" aria-hidden="true" />
    <span class="brand__name">{{ site.name }}</span>
  </span>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  color: var(--color-burgundy);
}

.brand__logo {
  flex: none;
  width: var(--brand-size);
  height: var(--brand-size);
  border-radius: 50%;
  object-fit: contain;
}

.brand__divider {
  width: 1px;
  height: 28px;
  background: var(--color-border);
}

.brand__name {
  font-family: var(--font-serif);
  font-size: 1.45rem;
  font-weight: 500;
  letter-spacing: 0.005em;
  white-space: nowrap;
}

@media (max-width: 420px) {
  .brand {
    gap: 10px;
  }

  .brand__logo {
    width: 40px;
    height: 40px;
  }

  .brand__divider {
    display: none;
  }

  .brand__name {
    font-size: 1.25rem;
  }
}
</style>
