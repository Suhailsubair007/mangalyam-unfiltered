<script setup lang="ts">
import { adminCopy } from '~/data/admin'

const { photos: copy } = adminCopy

const props = defineProps<{ request: <T>(send: () => Promise<T>) => Promise<T> }>()

const uploaded = useUploadedPhotos()
const { showNotice } = useAdminNotice()

const editing = ref<PhotoSlot>()
const confirming = ref<PhotoSlot>()
const restoring = ref<PhotoSlot>()
const error = ref('')

onMounted(async () => {
  try {
    await loadUploadedPhotos({ fresh: true })
  } catch {
    error.value = copy.loadFailed
  }
})

function changedOn(updatedAt: number) {
  return copy.changed(
    new Date(updatedAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  )
}

async function save(slot: PhotoSlot, body: FormData) {
  const response = await props.request(() =>
    $fetch<{ photos: UploadedPhotos }>(`/api/admin/photos/${slot}`, { method: 'PUT', body }),
  )
  uploaded.value = response.photos
  showNotice(copy.saved)
}

async function restore(slot: PhotoSlot) {
  if (restoring.value) return
  restoring.value = slot
  error.value = ''
  try {
    const response = await props.request(() =>
      $fetch<{ photos: UploadedPhotos }>(`/api/admin/photos/${slot}`, { method: 'DELETE' }),
    )
    uploaded.value = response.photos
    // A new version, so the browser does not show the removed photo from its cache.
    restoredAt.value = Date.now()
    showNotice(copy.restored)
  } catch {
    error.value = copy.saveFailed
  } finally {
    confirming.value = undefined
    restoring.value = undefined
  }
}

const restoredAt = ref(Date.now())
const versionOf = (slot: PhotoSlot) => uploaded.value[slot]?.updatedAt ?? restoredAt.value
</script>

<template>
  <div>
    <h1 class="photos__heading">{{ copy.heading }}</h1>
    <p class="photos__intro">{{ copy.intro }}</p>
    <p v-if="error" class="form-error photos__error" role="alert">{{ error }}</p>

    <ul class="photos">
      <li v-for="slot in PHOTO_SLOTS" :key="slot" class="photos__item">
        <img
          class="photos__image"
          :src="photoUrl(slot, photoWidths(slot)[1] ?? '', versionOf(slot))"
          :alt="uploaded[slot]?.alt ?? ''"
        />
        <div class="photos__body">
          <h2 class="photos__name">{{ copy.areas[slot].name }}</h2>
          <p class="form-note">{{ copy.areas[slot].place }}</p>
          <p class="form-note">
            {{ uploaded[slot] ? changedOn(uploaded[slot].updatedAt) : copy.original }}
          </p>

          <div v-if="confirming === slot" class="photos__actions">
            <p class="photos__question">{{ copy.restoreQuestion }}</p>
            <button type="button" class="btn btn--primary" @click="restore(slot)">
              <AdminSpinner v-if="restoring === slot" />
              {{ copy.restoreYes }}
            </button>
            <button type="button" class="btn btn--outline" @click="confirming = undefined">
              {{ copy.restoreNo }}
            </button>
          </div>
          <div v-else class="photos__actions">
            <button
              type="button"
              class="btn btn--primary"
              :aria-label="copy.changeLabel(copy.areas[slot].name)"
              @click="editing = slot"
            >
              {{ copy.change }}
            </button>
            <button
              v-if="uploaded[slot]"
              type="button"
              class="btn btn--outline"
              @click="confirming = slot"
            >
              {{ copy.restore }}
            </button>
          </div>
        </div>
      </li>
    </ul>

    <AdminPhotoEditor
      v-if="editing"
      :key="editing"
      :slot-name="editing"
      :save="save"
      @close="editing = undefined"
    />
  </div>
</template>

<style scoped>
.photos__heading {
  font-family: var(--font-serif);
  font-size: 2.3rem;
  font-weight: 600;
  line-height: 1.1;
  color: var(--color-burgundy);
}

.photos__intro {
  margin-top: 8px;
  max-width: 60ch;
  color: var(--color-text-muted);
}

.photos__error {
  margin-top: 16px;
}

.photos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
  gap: 20px;
  margin-top: 28px;
}

.photos__item {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-field);
}

/* The whole photo is shown, in its own shape, on an even-sized stage. */
.photos__image {
  width: 100%;
  height: 240px;
  object-fit: contain;
  background: var(--color-border);
}

.photos__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 18px;
}

.photos__name {
  font-size: 1.08rem;
  font-weight: 600;
  line-height: 1.35;
}

.photos__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 16px;
}

.photos__actions .btn {
  gap: 8px;
  min-height: 44px;
  padding: 10px 16px;
  font-size: 0.95rem;
}

.photos__question {
  flex-basis: 100%;
}
</style>
