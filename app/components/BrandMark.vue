<script setup lang="ts">
import { site } from '~/data/site'

const props = withDefaults(defineProps<{ inverse?: boolean; size?: number }>(), {
  inverse: false,
  size: 48,
})
</script>

<template>
  <span class="brand" :class="{ 'brand--inverse': inverse }">
    <!-- Official logo; falls back to a CSS monogram if site.logo is null. -->
    <NuxtImg
      v-if="site.logo"
      :src="site.logo"
      alt=""
      class="brand__logo"
      :width="props.size"
      :height="props.size"
      :style="{ width: `${props.size}px`, height: `${props.size}px` }"
      densities="x1 x2 x3"
      format="webp"
    />
    <span v-else class="brand__monogram" aria-hidden="true">M</span>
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

.brand__monogram,
.brand__logo {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
}

.brand__logo {
  object-fit: contain;
}

.brand__monogram {
  display: grid;
  place-items: center;
  background: var(--color-burgundy);
  color: var(--color-gold);
  font-family: var(--font-serif);
  font-size: 1.65rem;
  font-weight: 500;
  line-height: 1;
  padding-top: 2px;
  box-shadow: inset 0 0 0 3px var(--color-burgundy), inset 0 0 0 4px rgb(200 165 102 / 0.55);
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

.brand--inverse {
  color: var(--color-ivory);
}

.brand--inverse .brand__monogram {
  background: var(--color-ivory);
  color: var(--color-burgundy);
  box-shadow: inset 0 0 0 3px var(--color-ivory), inset 0 0 0 4px rgb(121 25 35 / 0.35);
}

.brand--inverse .brand__divider {
  background: rgb(249 245 238 / 0.25);
}

@media (max-width: 420px) {
  .brand {
    gap: 10px;
  }
  .brand__monogram,
  .brand__logo {
    width: 40px !important;
    height: 40px !important;
  }
  .brand__monogram {
    font-size: 1.4rem;
  }
  .brand__divider {
    display: none;
  }
  .brand__name {
    font-size: 1.25rem;
  }
}
</style>
