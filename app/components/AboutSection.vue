<script setup lang="ts">
import { site } from '~/data/site'

const { about } = site
</script>

<template>
  <section id="about" class="about section" aria-labelledby="about-title">
    <div class="about__inner container">
      <div class="about__media" :style="placeholderStyle(about.image, about.focus)">
        <NuxtPicture
          :src="about.image"
          :alt="about.imageAlt"
          width="1536"
          height="1024"
          sizes="100vw md:50vw lg:40vw"
          loading="lazy"
          :img-attrs="{ style: `object-position: ${about.focus}` }"
        />
      </div>

      <div class="about__copy">
        <p class="section-label"><span class="section-label__num">02</span>About us</p>
        <h2 id="about-title" class="heading about__title">{{ about.title }}</h2>
        <p class="about__body">{{ about.body }}</p>
        <a href="#book" aria-haspopup="dialog" class="text-link about__link">Book your date</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about {
  background: var(--color-ivory-deep);
}

.about__inner {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  align-items: center;
  gap: clamp(40px, 8vw, 120px);
}

.about__media {
  aspect-ratio: 4 / 4.6;
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--color-border);
}

.about__media :deep(picture),
.about__media :deep(img) {
  width: 100%;
  height: 100%;
}

.about__media :deep(img) {
  object-fit: cover;
}

.about__title {
  margin-top: 16px;
  max-width: 18ch;
}

.about__body {
  margin-top: clamp(18px, 2vw, 26px);
  max-width: 46ch;
  font-size: clamp(1rem, 0.96rem + 0.2vw, 1.1rem);
  line-height: 1.75;
  color: var(--color-text-muted);
}

.about__link {
  margin-top: clamp(24px, 3vw, 34px);
}

@media (max-width: 767px) {
  .about__inner {
    grid-template-columns: minmax(0, 1fr);
  }

  .about__media {
    aspect-ratio: 4 / 4.2;
  }
}
</style>
