<script setup lang="ts">
/** A photo that can be changed from the admin page. Fills its container. */
const props = defineProps<{
  area: PhotoSlot
  /** Describes the original photo. Uploaded photos bring their own description. */
  alt: string
  /** How wide the photo is shown, as in the HTML sizes attribute. */
  sizes: string
  /** Loads the photo first, for the one at the top of the page. */
  priority?: boolean
}>()

const uploaded = useUploadedPhotos()

const widths = photoWidths(props.area)
const largest = widths.at(-1) ?? 0
const srcset = widths.map((width) => `${photoUrl(props.area, width)} ${width}w`).join(', ')

if (props.priority) {
  useHead({
    link: [
      {
        rel: 'preload',
        as: 'image',
        imagesrcset: srcset,
        imagesizes: props.sizes,
        fetchpriority: 'high',
      },
    ],
  })
}
</script>

<template>
  <img
    class="photo"
    :src="photoUrl(area, largest)"
    :srcset="srcset"
    :sizes="sizes"
    :alt="uploaded[area]?.alt ?? alt"
    :width="largest"
    :height="Math.round(largest / photoRatio(area))"
    :loading="priority ? 'eager' : 'lazy'"
    :fetchpriority="priority ? 'high' : undefined"
    :style="{
      '--focus': photoFocus(area),
      backgroundImage: `url('${photoUrl(area, PHOTO_PREVIEW)}')`,
    }"
  />
</template>

<style scoped>
.photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--focus);
  background-position: var(--focus);
  background-size: cover;
}
</style>
