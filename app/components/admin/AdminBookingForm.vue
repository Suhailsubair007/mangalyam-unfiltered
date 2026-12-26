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
        <DialogDescription class="form-note add__intro">{{ copy.intro }}</DialogDescription>

        <form id="add-booking" class="add__form" novalidate @submit.prevent="submit">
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
          </div>
        </form>

        <div class="add__footer">
          <p v-if="failure" class="form-error add__failure" role="alert">{{ failure }}</p>
          <DialogClose class="btn btn--outline add__btn">{{ copy.cancel }}</DialogClose>
          <button
            type="submit"
            form="add-booking"
            class="btn btn--primary add__btn"
            :aria-disabled="isSending"
          >
            <AdminSpinner v-if="isSending" />
            {{ isSending ? copy.sending : copy.submit }}
          </button>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.add-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgb(41 20 22 / 0.5);
}

.add {
  position: fixed;
  inset: 0;
  z-index: 101;
  display: flex;
  flex-direction: column;
  width: min(880px, 100vw - 40px);
  height: fit-content;
  max-height: calc(100dvh - 40px);
  margin: auto;
  overflow: hidden;
  border-radius: 14px;
  background: var(--color-ivory);
  box-shadow: 0 40px 90px -30px rgb(41 10 14 / 0.6);
}

.add:focus {
  outline: none;
}

/* ---------- Opening and closing ---------- */

.add-overlay[data-state='open'] {
  animation: add-fade 200ms var(--ease);
}

.add-overlay[data-state='closed'] {
  animation: add-fade 150ms var(--ease) reverse forwards;
}

.add[data-state='open'] {
  animation: add-rise 280ms var(--ease);
}

.add[data-state='closed'] {
  animation: add-rise 150ms var(--ease) reverse forwards;
}

@keyframes add-fade {
  from {
    opacity: 0;
  }
}

@keyframes add-rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

/* ---------- Layout: only the form scrolls ---------- */

.add__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 20px 0 32px;
}

.add__title {
  font-family: var(--font-serif);
  font-size: 1.9rem;
  font-weight: 600;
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
  transition: background-color 160ms var(--ease);
}

.add__close:hover {
  background: var(--color-ivory-deep);
}

.add__intro {
  padding: 0 32px 16px;
}

.add__form {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 36px;
  min-height: 0;
  padding: 4px 32px 24px;
  overflow-y: auto;
  border-top: 1px solid var(--color-border);
}

.add__dates {
  margin-top: 14px;
  font-weight: 500;
}

.add__fields {
  display: grid;
  gap: 14px;
  align-content: start;
  margin-top: 16px;
}

.add__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 32px;
  border-top: 1px solid var(--color-border);
  background: var(--color-field);
}

.add__failure {
  flex: 1 1 240px;
}

.add__btn {
  gap: 8px;
  min-height: 44px;
  padding: 10px 20px;
}

@media (max-width: 759px) {
  .add {
    width: 100%;
    height: 100dvh;
    max-height: none;
    border-radius: 0;
  }

  .add__top {
    padding: 12px 10px 0 20px;
  }

  .add__intro {
    padding: 0 20px 14px;
  }

  .add__form {
    grid-template-columns: minmax(0, 1fr);
    padding: 4px 20px 24px;
  }

  .add__footer {
    padding: 12px 20px;
  }

  .add__btn {
    flex: 1;
  }
}
</style>
