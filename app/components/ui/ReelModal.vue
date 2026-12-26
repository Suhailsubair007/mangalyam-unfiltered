<script setup lang="ts">
import { work } from '~/data/sections'
import type { WorkItem } from '~/types/content'

/**
 * Plays a verified reel in a native <dialog>.
 * Only rendered when a work item has a `videoSrc` configured in data/sections.ts.
 */
defineProps<{ item: WorkItem }>()
const emit = defineEmits<{ close: [] }>()

const dialogRef = ref<HTMLDialogElement | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)

onMounted(() => {
  dialogRef.value?.showModal()
  document.documentElement.style.overflow = 'hidden'
})

onBeforeUnmount(() => {
  videoRef.value?.pause()
  document.documentElement.style.overflow = ''
})

function onBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) emit('close')
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="reel"
    :aria-label="item.title"
    @cancel.prevent="emit('close')"
    @click="onBackdropClick"
  >
    <div class="reel__frame">
      <video
        ref="videoRef"
        class="reel__video"
        :src="item.videoSrc"
        :poster="item.videoPoster ?? photoUrl(item.photo, photoWidths(item.photo).at(-1) ?? '')"
        controls
        playsinline
        preload="metadata"
      />
      <button type="button" class="reel__close" @click="emit('close')">
        <span class="visually-hidden">{{ work.closeLabel }}</span>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.reel {
  padding: 0;
  border: 0;
  background: transparent;
  max-width: min(92vw, 460px);
  max-height: 92svh;
}

.reel::backdrop {
  background: rgb(41 35 33 / 0.82);
}

.reel__frame {
  position: relative;
  aspect-ratio: 9 / 16;
  max-height: 88svh;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: #000;
}

.reel__video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.reel__close {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: rgb(249 245 238 / 0.92);
  color: var(--color-burgundy);
  font-size: 1.6rem;
  line-height: 1;
  cursor: pointer;
}
</style>
