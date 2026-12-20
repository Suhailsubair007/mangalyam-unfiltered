<script setup lang="ts">
import { site } from '~/data/site'

const { hero } = site
</script>

<template>
  <section id="home" class="hero" aria-labelledby="hero-title">
    <div class="hero__copy">
      <p class="eyebrow">{{ hero.eyebrow }}</p>
      <h1 id="hero-title" class="hero__title display">
        The moments <span class="hero__nowrap">in between.</span>
      </h1>
      <p class="hero__body">{{ hero.body }}</p>
      <div class="hero__actions">
        <a href="#book" aria-haspopup="dialog" class="btn btn--primary">
          Book your date
          <span class="btn__arrow" aria-hidden="true">→</span>
        </a>
        <a href="#work" class="text-link">See our work</a>
      </div>
      <ul class="hero__points" aria-label="What you get">
        <li>Candid moments</li>
        <li>Instant reels</li>
        <li>Kerala weddings</li>
      </ul>
    </div>

    <div class="hero__media" :style="placeholderStyle(hero.image, '60% 38%')">
      <NuxtPicture
        :src="hero.image"
        :alt="hero.imageAlt"
        width="1536"
        height="1024"
        sizes="100vw md:100vw lg:60vw"
        loading="eager"
        fetchpriority="high"
        :preload="{ fetchPriority: 'high' }"
        :img-attrs="{ class: 'hero__img' }"
      />
    </div>
  </section>
</template>

<style scoped>
.hero {
  --inset: max(var(--gutter), calc((100% - var(--container)) / 2));
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(0, 46fr) minmax(0, 54fr);
  align-items: center;
  /* Fill the laptop screen under the sticky header: no more, no less. */
  height: clamp(600px, 100svh, 980px);
  padding-top: var(--header-h);
  padding-left: var(--inset);
  overflow: hidden;
  background: var(--color-ivory);
}

.hero__copy {
  position: relative;
  z-index: 2;
  grid-column: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-block: clamp(24px, 4vh, 56px);
  padding-right: clamp(20px, 3vw, 48px);
}

.hero__title {
  margin-top: clamp(16px, 2.6vh, 26px);
  font-size: clamp(2.6rem, 1.5rem + 2.9vw, 4.25rem);
  line-height: 1.03;
}

.hero__nowrap {
  display: block;
  white-space: nowrap;
}

.hero__body {
  margin-top: clamp(14px, 2.2vh, 22px);
  max-width: 38ch;
  font-size: clamp(1rem, 0.95rem + 0.25vw, 1.15rem);
  color: var(--color-text);
  line-height: 1.55;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px 36px;
  margin-top: clamp(22px, 3.6vh, 36px);
}

.hero__actions .btn {
  min-height: 52px;
  padding-inline: 32px;
}

.hero__points {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 0;
  margin-top: clamp(22px, 3.6vh, 36px);
  font-size: 0.86rem;
  letter-spacing: 0.02em;
  color: var(--color-text-muted);
}

.hero__points li + li::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 4px;
  margin: 0 14px;
  vertical-align: middle;
  border-radius: 50%;
  background: var(--color-gold);
}

/* Photo is full-bleed to the right, top and bottom edges of the hero. */
.hero__media {
  position: absolute;
  z-index: 1;
  top: 0;
  right: 0;
  bottom: 0;
  width: 62%;
  background: var(--color-ivory);
  /* Soft fade of the photo's left edge into the page background. */
  -webkit-mask-image: linear-gradient(
    to right,
    transparent 0%,
    rgb(0 0 0 / 0.5) 9%,
    #000 20%
  );
  mask-image: linear-gradient(
    to right,
    transparent 0%,
    rgb(0 0 0 / 0.5) 9%,
    #000 20%
  );
}

.hero__media :deep(picture),
.hero__media :deep(img) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.hero__media :deep(img) {
  object-fit: cover;
  object-position: 60% 38%;
}

/* Light feather under the navbar only; the bottom edge stays crisp. */
.hero__media::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(
      to bottom,
      rgb(249 245 238 / 0.94) 0%,
      rgb(249 245 238 / 0.82) calc(var(--header-h) * 0.55),
      rgb(249 245 238 / 0.35) calc(var(--header-h) * 0.9),
      transparent calc(var(--header-h) * 1.15)
    );
}

/* ---------- Phones & tablets: text on top, photo fills the rest of the screen ---------- */
@media (max-width: 899px) {
  .hero {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    height: auto;
    min-height: min(100svh, 960px);
    padding-top: 0;
    padding-left: 0;
  }

  .hero__copy {
    flex: none;
    padding: calc(var(--header-h) + clamp(16px, 4svh, 36px)) var(--gutter) clamp(24px, 4svh, 40px);
  }

  .hero__title {
    margin-top: 16px;
    font-size: clamp(2.6rem, 11.5vw, 3.6rem);
  }

  .hero__body {
    margin-top: 14px;
    max-width: 32ch;
    font-size: 1.02rem;
    text-wrap: balance;
  }

  .hero__actions {
    flex-wrap: nowrap;
    gap: 14px 22px;
    margin-top: 24px;
  }

  .hero__actions .btn {
    padding-inline: 24px;
    white-space: nowrap;
  }

  .hero__points {
    display: none;
  }

  /* The photo takes whatever height the copy leaves, never less than a usable minimum. */
  .hero__media {
    position: relative;
    flex: 1 1 auto;
    width: 100%;
    min-height: clamp(280px, 42svh, 520px);
    /* Short fade into the copy above; the roof beams stay a clean dark edge. */
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 9%);
    mask-image: linear-gradient(to bottom, transparent 0%, #000 9%);
  }

  .hero__media::after {
    display: none;
  }

  .hero__media :deep(img) {
    object-position: 50% 35%;
  }
}

/* Small phones */
@media (max-width: 400px) {
  .hero .eyebrow {
    gap: 12px;
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    white-space: nowrap;
  }

  .hero .eyebrow::after {
    width: 28px;
  }
}

/* Short laptop screens (e.g. 1366x768, 1280x720): tighten the copy. */
@media (min-width: 900px) and (max-height: 760px) {
  .hero__title {
    font-size: clamp(2.4rem, 1rem + 2.6vw, 3.4rem);
  }

  .hero__points {
    display: none;
  }
}
</style>
