<script setup lang="ts">
import { work } from '~/data/sections'
import { site } from '~/data/site'
import type { WorkItem } from '~/types/content'

const activeItem = ref<WorkItem | null>(null)
// The notice about concept images goes once every photo here is a real one.
const uploaded = useUploadedPhotos()
const hasConceptPhotos = computed(
  () => work.isPreview && work.items.some((item) => !uploaded.value[item.photo]),
)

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
          <SectionLabel number="01">{{ work.label }}</SectionLabel>
          <h2 id="work-title" class="heading work__title">{{ work.title }}</h2>
          <p class="lede work__intro">{{ work.intro }}</p>
        </div>
        <ExternalLink :href="site.instagram.url" class="text-link work__link">
          <InstagramIcon />
          {{ work.instagramLink }}
        </ExternalLink>
      </header>

      <ul class="work__grid">
        <li v-for="(item, index) in work.items" :key="item.id">
          <figure class="work__card">
            <div class="work__media">
              <SitePhoto
                :area="item.photo"
                :alt="item.alt"
                sizes="(min-width: 768px) 33vw, 100vw"
              />
              <button
                v-if="item.videoSrc"
                type="button"
                class="work__play"
                :aria-label="`${work.playLabel} ${item.title}`"
                @click="openReel(item, $event)"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
                </svg>
              </button>
            </div>
            <figcaption class="work__caption">
              <span class="work__name">{{ item.title }}</span>
              <span class="work__number" aria-hidden="true">{{ formatIndex(index) }}</span>
            </figcaption>
          </figure>
        </li>
      </ul>

      <p v-if="hasConceptPhotos" class="work__notice">
        {{ work.previewNotice }}
        <ExternalLink :href="site.instagram.url">{{ work.previewLink }}</ExternalLink>.
      </p>
    </div>

    <ReelModal v-if="activeItem" :item="activeItem" @close="closeReel" />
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

.work__number {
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
  transition:
    background-color var(--dur) var(--ease),
    color var(--dur) var(--ease);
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
