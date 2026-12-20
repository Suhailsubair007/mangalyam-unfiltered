<script setup lang="ts">
import { site } from '~/data/site'

const { services } = site
</script>

<template>
  <section id="services" class="services section" aria-labelledby="services-title">
    <div class="container">
      <header class="services__header">
        <p class="section-label"><span class="section-label__num">03</span>What we do</p>
        <h2 id="services-title" class="heading services__title">{{ services.title }}</h2>
        <p class="lede services__intro">{{ services.intro }}</p>
      </header>

      <ol class="services__list">
        <li v-for="(item, i) in services.items" :key="item.id" class="services__item">
          <span class="services__num" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          <h3 class="services__name">{{ item.title }}</h3>
          <p class="services__desc">{{ item.description }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
/* The footer below has the same background and its own space at the top. */
.services {
  padding-bottom: 0;
}

.services__title {
  margin-top: 16px;
  max-width: 20ch;
}

.services__intro {
  margin-top: 14px;
  max-width: 52ch;
}

.services__list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(28px, 4vw, 56px);
  margin: clamp(36px, 5vw, 60px) 0 0;
  padding: 0;
  list-style: none;
}

.services__item {
  padding-top: 22px;
  border-top: 1px solid rgb(121 25 35 / 0.28);
}

.services__num {
  display: block;
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  font-variant-numeric: tabular-nums;
  color: var(--color-gold-text);
}

.services__name {
  margin-top: 26px;
  font-family: var(--font-serif);
  font-size: clamp(1.5rem, 1.3rem + 0.6vw, 1.85rem);
  font-weight: 500;
  line-height: 1.15;
  color: var(--color-burgundy);
}

.services__desc {
  margin-top: 8px;
  max-width: 30ch;
  color: var(--color-text-muted);
}

@media (max-width: 767px) {
  .services__list {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }

  .services__name {
    margin-top: 14px;
  }
}
</style>
