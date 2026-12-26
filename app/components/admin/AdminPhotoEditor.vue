<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { adminCopy } from '~/data/admin'

const MAX_FILE_SIZE = 40 * 1024 * 1024
const MAX_ZOOM = 3
const KEY_STEP = 0.05
const NOT_SET_UP_STATUS = 503

const { photoEditor: copy, photos: photosCopy } = adminCopy

const props = defineProps<{
  slotName: PhotoSlot
  save: (slot: PhotoSlot, body: FormData) => Promise<void>
}>()
const emit = defineEmits<{ close: [] }>()

const isOpen = ref(true)
const ratio = photoRatio(props.slotName)
const widths = photoWidths(props.slotName)

const photo = shallowRef<HTMLImageElement>()
const crop = reactive<PhotoCrop>({ zoom: 1, x: 0.5, y: 0.5 })
const alt = ref('')
const hasSubmitted = ref(false)
const isSaving = ref(false)
const error = ref('')

const altError = computed(() =>
  hasSubmitted.value && !alt.value.trim() ? copy.altRequired : undefined,
)

// ---------- Choosing a file ----------

const picker = useTemplateRef<HTMLInputElement>('picker')
let photoLink = ''

function forgetFile() {
  if (photoLink) URL.revokeObjectURL(photoLink)
  photoLink = ''
}
onBeforeUnmount(forgetFile)

async function useFile(file: File | undefined) {
  if (!file || isSaving.value) return
  error.value = ''
  if (file.size > MAX_FILE_SIZE) {
    error.value = copy.tooBig
    return
  }

  const link = URL.createObjectURL(file)
  try {
    photo.value = await openPhoto(link)
    forgetFile()
    photoLink = link
    Object.assign(crop, { zoom: 1, x: 0.5, y: 0.5 })
  } catch {
    URL.revokeObjectURL(link)
    error.value = copy.unreadable
  }
}

function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  useFile(input.files?.[0])
  // Lets the same file be chosen again.
  input.value = ''
}

// ---------- Positioning ----------

const area = computed(() => photo.value && cropArea(photo.value, ratio, crop))
const isSmall = computed(() => !!area.value && area.value.width < (widths[1] ?? 0))

/** Places the photo so that only the kept area shows inside the frame. */
const photoStyle = computed(() => {
  if (!photo.value || !area.value) return undefined
  const { width, height, left, top } = area.value
  return {
    width: `${(photo.value.naturalWidth / width) * 100}%`,
    height: `${(photo.value.naturalHeight / height) * 100}%`,
    left: `${(-left / width) * 100}%`,
    top: `${(-top / height) * 100}%`,
  }
})

const limit = (value: number) => Math.min(1, Math.max(0, value))

// Where the pointer was last, so a drag moves the photo by the same distance.
let lastPoint = { x: 0, y: 0 }

function onDrag(event: PointerEvent) {
  const frame = event.currentTarget as HTMLElement
  if (!frame.hasPointerCapture(event.pointerId) || !photo.value || !area.value) return
  const scale = area.value.width / frame.clientWidth
  const spareX = photo.value.naturalWidth - area.value.width
  const spareY = photo.value.naturalHeight - area.value.height
  if (spareX > 0) crop.x = limit(crop.x - ((event.clientX - lastPoint.x) * scale) / spareX)
  if (spareY > 0) crop.y = limit(crop.y - ((event.clientY - lastPoint.y) * scale) / spareY)
  lastPoint = { x: event.clientX, y: event.clientY }
}

function startDrag(event: PointerEvent) {
  const frame = event.currentTarget as HTMLElement
  frame.setPointerCapture(event.pointerId)
  lastPoint = { x: event.clientX, y: event.clientY }
}

function onKey(event: KeyboardEvent) {
  const moves: Record<string, [number, number]> = {
    ArrowLeft: [-KEY_STEP, 0],
    ArrowRight: [KEY_STEP, 0],
    ArrowUp: [0, -KEY_STEP],
    ArrowDown: [0, KEY_STEP],
  }
  const move = moves[event.key]
  if (!move) return
  event.preventDefault()
  crop.x = limit(crop.x + move[0])
  crop.y = limit(crop.y + move[1])
}

// ---------- Saving ----------

async function submit() {
  if (isSaving.value || !photo.value) return
  hasSubmitted.value = true
  error.value = ''
  if (altError.value) return

  isSaving.value = true
  try {
    const body = new FormData()
    body.set('alt', alt.value.trim())
    for (const width of widths) {
      body.set(String(width), await drawCrop(photo.value, ratio, crop, width))
    }
    body.set(PHOTO_PREVIEW, await drawCrop(photo.value, ratio, crop, PHOTO_PREVIEW_WIDTH))
    await props.save(props.slotName, body)
    isOpen.value = false
  } catch (failure) {
    const { statusCode } = failure as { statusCode?: number }
    error.value = statusCode === NOT_SET_UP_STATUS ? photosCopy.notSetUp : photosCopy.saveFailed
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay class="editor-overlay" />
      <DialogContent class="editor" @close-auto-focus="emit('close')">
        <div class="editor__top">
          <div>
            <DialogTitle class="editor__title">
              {{ photosCopy.areas[slotName].name }}
            </DialogTitle>
            <DialogDescription class="form-note">
              {{ photo ? copy.cropHint : photosCopy.areas[slotName].place }}
            </DialogDescription>
          </div>
          <DialogClose class="editor__close" :aria-label="copy.close">
            <span aria-hidden="true">×</span>
          </DialogClose>
        </div>

        <form
          id="photo-editor"
          class="editor__form"
          novalidate
          @submit.prevent="submit"
          @dragover.prevent
          @drop.prevent="useFile($event.dataTransfer?.files[0])"
        >
          <input
            ref="picker"
            type="file"
            accept="image/*"
            class="visually-hidden"
            tabindex="-1"
            aria-hidden="true"
            @change="onPick"
          />

          <button v-if="!photo" type="button" class="editor__choose" @click="picker?.click()">
            <span class="editor__choose-label">{{ copy.choose }}</span>
            <span class="form-note">{{ copy.chooseHint }}</span>
          </button>

          <template v-else>
            <div
              class="editor__frame"
              :style="{ aspectRatio: ratio, '--ratio': ratio }"
              tabindex="0"
              role="group"
              :aria-label="copy.cropLabel"
              @pointerdown="startDrag"
              @pointermove="onDrag"
              @keydown="onKey"
            >
              <img :src="photo.src" alt="" class="editor__photo" :style="photoStyle" />
            </div>

            <div class="editor__controls">
              <label class="editor__zoom">
                {{ copy.zoom }}
                <input
                  v-model.number="crop.zoom"
                  type="range"
                  min="1"
                  :max="MAX_ZOOM"
                  step="0.01"
                />
              </label>
              <button type="button" class="editor__another" @click="picker?.click()">
                {{ copy.chooseAnother }}
              </button>
            </div>
            <p v-if="isSmall" class="form-note">{{ copy.small }}</p>

            <BookingField
              v-model="alt"
              name="photo-alt"
              type="text"
              autocomplete="off"
              required
              :maxlength="PHOTO_ALT_LIMIT"
              :label="copy.alt"
              :placeholder="copy.altPlaceholder"
              :error="altError"
              hint-id="photo-alt-hint"
            />
            <p id="photo-alt-hint" class="form-note editor__hint">{{ copy.altHint }}</p>
          </template>
        </form>

        <div class="editor__footer">
          <p v-if="error" class="form-error editor__error" role="alert">{{ error }}</p>
          <DialogClose class="btn btn--outline">{{ copy.cancel }}</DialogClose>
          <button
            v-if="photo"
            type="submit"
            form="photo-editor"
            class="btn btn--primary"
            :aria-disabled="isSaving"
          >
            <AdminSpinner v-if="isSaving" />
            {{ isSaving ? copy.saving : copy.save }}
          </button>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.editor-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgb(41 20 22 / 0.5);
}

.editor {
  position: fixed;
  inset: 0;
  z-index: 101;
  display: flex;
  flex-direction: column;
  width: min(600px, 100vw - 40px);
  height: fit-content;
  max-height: calc(100dvh - 40px);
  margin: auto;
  overflow: hidden;
  border-radius: 14px;
  background: var(--color-ivory);
  box-shadow: 0 40px 90px -30px rgb(41 10 14 / 0.6);
}

.editor:focus {
  outline: none;
}

.editor-overlay[data-state='open'] {
  animation: editor-fade 200ms var(--ease);
}

.editor-overlay[data-state='closed'] {
  animation: editor-fade 150ms var(--ease) reverse forwards;
}

.editor[data-state='open'] {
  animation: editor-rise 280ms var(--ease);
}

.editor[data-state='closed'] {
  animation: editor-rise 150ms var(--ease) reverse forwards;
}

@keyframes editor-fade {
  from {
    opacity: 0;
  }
}

@keyframes editor-rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

.editor__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 16px 16px 28px;
  border-bottom: 1px solid var(--color-border);
}

.editor__title {
  font-family: var(--font-serif);
  font-size: 1.8rem;
  font-weight: 600;
  line-height: 1.15;
  color: var(--color-burgundy);
}

.editor__close {
  flex: none;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--color-burgundy);
  font-size: 1.7rem;
  line-height: 1;
  cursor: pointer;
}

.editor__close:hover {
  background: var(--color-ivory-deep);
}

.editor__form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  padding: 20px 28px;
  overflow-y: auto;
}

.editor__form > * {
  flex: none;
}

/* ---------- Choosing ---------- */

.editor__choose {
  display: grid;
  gap: 4px;
  place-content: center;
  justify-items: center;
  min-height: 220px;
  padding: 24px;
  border: 1.5px dashed var(--color-field-border);
  border-radius: var(--radius-lg);
  background: var(--color-field);
  cursor: pointer;
  transition: border-color 160ms var(--ease);
}

.editor__choose:hover {
  border-color: var(--color-burgundy);
}

.editor__choose-label {
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--color-burgundy);
}

/* ---------- Positioning ---------- */

.editor__frame {
  position: relative;
  width: min(100%, 46dvh * var(--ratio));
  margin-inline: auto;
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--color-border);
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.editor__frame:active {
  cursor: grabbing;
}

.editor__photo {
  position: absolute;
  max-width: none;
  pointer-events: none;
}

.editor__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 24px;
}

.editor__zoom {
  display: flex;
  flex: 1 1 220px;
  align-items: center;
  gap: 12px;
  font-weight: 500;
}

.editor__zoom input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  accent-color: var(--color-burgundy);
}

.editor__another {
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  font-weight: 500;
  color: var(--color-burgundy);
  text-decoration: underline;
  text-underline-offset: 5px;
  cursor: pointer;
}

.editor__hint {
  margin-top: -8px;
}

/* ---------- Footer ---------- */

.editor__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 28px;
  border-top: 1px solid var(--color-border);
  background: var(--color-field);
}

.editor__error {
  flex: 1 1 220px;
}

.editor__footer .btn {
  gap: 8px;
  min-height: 44px;
  padding: 10px 20px;
}

@media (max-width: 599px) {
  .editor {
    width: 100%;
    height: 100dvh;
    max-height: none;
    border-radius: 0;
  }

  .editor__form {
    flex: 1;
    padding-inline: 20px;
  }

  .editor__top {
    padding-left: 20px;
  }

  .editor__footer {
    padding-inline: 20px;
  }

  .editor__footer .btn {
    flex: 1;
  }
}
</style>
