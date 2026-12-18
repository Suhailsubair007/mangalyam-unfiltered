<script setup lang="ts">
import { site, type WorkItem } from '~/data/site'

const { work, instagram } = site
const hasVideos = work.items.some((item: WorkItem) => !!item.videoSrc)

const activeItem = ref<WorkItem | null>(null)
let lastTrigger: HTMLElement | null = null

function openReel(item: WorkItem, event: MouseEvent) {
  lastTrigger = event.currentTarget as HTMLElement
  activeItem.value = item
}

function closeReel() {
  activeItem.value = null
  nextTick(() => lastTrigger?.focus())
}
</script>

<template>
  <section id="work" class="work section" aria-labelledby="work-title">
    <div class="container">
      <header class="work__header">
        <div>
          <p class="section-label"><span class="section-label__num">01</span>Our work</p>
          <h2 id="work-title" class="heading work__title">{{ work.title }}</h2>
          <p class="lede work__intro">{{ work.intro }}</p>
        </div>
        <a :href="instagram.url" class="text-link work__link" target="_blank" rel="noopener noreferrer">
          <InstagramIcon :size="18" />
          View more on Instagram
          <span class="visually-hidden">(opens in a new tab)</span>
        </a>
      </header>

      <ul class="work__grid">
        <li v-for="(item, i) in work.items" :key="item.id">
          <figure class="work__card">
            <div class="work__media" :style="placeholderStyle(item.image, item.focus)">
              <NuxtPicture
                :src="item.image"
                :alt="item.alt"
                width="1024"
                height="1536"
                sizes="100vw sm:50vw lg:33vw"
                loading="lazy"
                :img-attrs="{ style: `object-position: ${item.focus ?? '50% 50%'}` }"
              />
              <button
                v-if="item.videoSrc"
                type="button"
                class="work__play"
                :aria-label="`Play reel: ${item.title}`"
                @click="openReel(item, $event)"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
                </svg>
              </button>
            </div>
            <figcaption class="work__caption">
              <span class="work__name">{{ item.title }}</span>
              <span class="work__num" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
            </figcaption>
          </figure>
        </li>
      </ul>

      <p v-if="work.isPreview" class="work__notice">
        Concept imagery while our portfolio is being curated. Real reels are on
        <a :href="instagram.url" target="_blank" rel="noopener noreferrer">Instagram</a>.
      </p>
    </div>

    <ReelModal v-if="hasVideos && activeItem" :item="activeItem" @close="closeReel" />
  </section>
</template>

<style scoped>
.work__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px 40px;
}

.work__title {
  margin-top: 16px;
}

.work__intro {
  margin-top: 12px;
  max-width: 44ch;
}

.work__link {
  margin-bottom: 6px;
}

.work__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 2vw, 28px);
  margin-top: clamp(32px, 4vw, 52px);
}

.work__media {
  position: relative;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--color-ivory-deep);
}

.work__media :deep(picture),
.work__media :deep(img) {
  width: 100%;
  height: 100%;
}

.work__media :deep(img) {
  object-fit: cover;
}

.work__caption {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-top: 14px;
}

.work__name {
  font-family: var(--font-serif);
  font-size: clamp(1.3rem, 1.1rem + 0.5vw, 1.6rem);
  font-weight: 500;
  line-height: 1.2;
  color: var(--color-burgundy);
}

.work__num {
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-muted);
}

.work__play {
  position: absolute;
  left: 16px;
  bottom: 16px;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  padding: 0 0 0 2px;
  border: 0;
  border-radius: 50%;
  background: var(--color-ivory);
  color: var(--color-burgundy);
  cursor: pointer;
  transition: background-color var(--dur) var(--ease), color var(--dur) var(--ease);
}

.work__play:hover {
  background: var(--color-burgundy);
  color: var(--color-ivory);
}

.work__notice {
  margin-top: clamp(28px, 3.5vw, 40px);
  font-size: 0.88rem;
  color: var(--color-text-muted);
}

.work__notice a {
  color: var(--color-burgundy);
  text-underline-offset: 3px;
}

@media (max-width: 767px) {
  .work__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }

  .work__media {
    aspect-ratio: 4 / 4.6;
  }
}
</style>
