<script setup lang="ts">
import { site } from '~/data/site'

// Rendered only when real, client-approved quotes are added to site.testimonials.
const { testimonials } = site
</script>

<template>
  <section class="testimonials section" aria-labelledby="testimonials-title">
    <div class="container">
      <h2 id="testimonials-title" class="heading">Kind words</h2>
      <ul class="testimonials__list">
        <li v-for="t in testimonials" :key="t.name">
          <figure>
            <blockquote class="testimonials__quote">“{{ t.quote }}”</blockquote>
            <figcaption class="testimonials__cite">
              {{ t.name }}<span v-if="t.context"> · {{ t.context }}</span>
            </figcaption>
          </figure>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.testimonials__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 40px;
  margin-top: 40px;
}

.testimonials__quote {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-style: italic;
  line-height: 1.35;
  color: var(--color-text);
}

.testimonials__cite {
  margin-top: 16px;
  font-size: 0.9rem;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
}
</style>
