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

const DATE_TAKEN_STATUS = 409
const { form: copy, booking: bookingCopy } = adminCopy

const props = defineProps<{
  bookedDates: string[]
  add: (input: BookingInput) => Promise<void>
}>()
const isOpen = defineModel<boolean>('open', { required: true })

const emptyForm = (): BookingInput => ({
  name: '',
  email: '',
  phone: '',
  dates: [],
  location: '',
  message: '',
})

const form = reactive(emptyForm())
const isSending = ref(false)
const failure = ref('')
const hasSubmitted = ref(false)
const errors = computed<BookingErrors>(() =>
  hasSubmitted.value ? validateBooking(form, { addedByAdmin: true }) : {},
)

async function submit() {
  if (isSending.value) return
  hasSubmitted.value = true
  failure.value = ''
  if (Object.keys(errors.value).length) return

  isSending.value = true
  try {
    await props.add(form)
    Object.assign(form, emptyForm())
    hasSubmitted.value = false
    isOpen.value = false
  } catch (error) {
    const { statusCode } = error as { statusCode?: number }
    failure.value =
      statusCode === DATE_TAKEN_STATUS ? bookingCopy.dateTaken : bookingCopy.saveFailed
  } finally {
    isSending.value = false
  }
}
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay class="add-overlay" />
      <DialogContent class="add">
        <div class="add__top">
          <DialogTitle class="add__title">{{ copy.heading }}</DialogTitle>
          <DialogClose class="add__close" :aria-label="copy.close">
            <span aria-hidden="true">×</span>
          </DialogClose>
        </div>
        <DialogDescription class="form-note">{{ copy.intro }}</DialogDescription>

        <form class="add__form" novalidate @submit.prevent="submit">
          <div>
            <BookingCalendar v-model="form.dates" :booked-dates="bookedDates" :loading="false" />
            <p class="add__dates" :class="{ 'form-error': errors.dates }">
              {{ errors.dates ?? (formatDates(form.dates) || copy.noDates) }}
            </p>
          </div>
          <div class="add__fields">
            <BookingField
              v-model="form.name"
              name="admin-name"
              type="text"
              autocomplete="off"
              required
              :label="copy.name"
              :placeholder="copy.namePlaceholder"
              :error="errors.name"
            />
            <BookingField
              v-model="form.location"
              name="admin-location"
              type="text"
              autocomplete="off"
              :label="copy.location"
              :label-note="copy.optional"
              :error="errors.location"
            />
            <BookingField
              v-model="form.phone"
              name="admin-phone"
              type="tel"
              autocomplete="off"
              :label="copy.phone"
              :label-note="copy.optional"
              :error="errors.phone"
            />
            <BookingField
              v-model="form.email"
              name="admin-email"
              type="email"
              autocomplete="off"
              :label="copy.email"
              :label-note="copy.optional"
              :error="errors.email"
            />
            <BookingField
              v-model="form.message"
              name="admin-message"
              multiline
              rows="3"
              :maxlength="BOOKING_LIMITS.message"
              :label="copy.message"
              :label-note="copy.optional"
              :error="errors.message"
            />
            <p v-if="failure" class="form-error" role="alert">{{ failure }}</p>
            <button type="submit" class="btn btn--primary" :aria-disabled="isSending">
              {{ isSending ? copy.sending : copy.submit }}
            </button>
          </div>
        </form>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.add-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgb(41 20 22 / 0.62);
}

.add {
  position: fixed;
  inset: 0;
  z-index: 101;
  width: min(880px, 100vw - 40px);
  height: fit-content;
  max-height: calc(100dvh - 40px);
  margin: auto;
  padding: 24px 32px 32px;
  overflow-y: auto;
  border-radius: 14px;
  background: var(--color-ivory);
}

.add:focus {
  outline: none;
}

.add__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.add__title {
  font-family: var(--font-serif);
  font-size: 2rem;
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-burgundy);
}

.add__close {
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

.add__close:hover {
  background: var(--color-ivory-deep);
}

.add__form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 36px;
  margin-top: 8px;
}

.add__dates {
  margin-top: 14px;
  font-weight: 500;
}

.add__fields {
  display: grid;
  gap: 14px;
  align-content: start;
  margin-top: 12px;
}

@media (max-width: 759px) {
  .add {
    width: 100%;
    height: 100dvh;
    max-height: none;
    padding: 16px 20px 24px;
    border-radius: 0;
  }

  .add__form {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
