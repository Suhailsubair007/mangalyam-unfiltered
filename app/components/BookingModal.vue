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
import { site } from '~/data/site'

/** Booking window: choose dates, add details, done. Opened by any link to #book. */
defineProps<{ image: string }>()
const open = defineModel<boolean>('open', { required: true })

const { booking, email, instagram } = site

// Kept here, outside the dialog content, so closing by accident loses nothing.
const step = ref<'date' | 'details' | 'done'>('date')
const form = reactive<BookingInput>({ name: '', email: '', phone: '', dates: [], location: '', message: '' })
const website = ref('') // Hidden spam trap, see server/api/bookings.post.ts
const errors = ref<BookingErrors>({})
const dateError = ref('')
const submitted = ref(false)
const sending = ref(false)
const failed = ref(false)
const requestedDates = ref<string[]>([])

const bookedDates = ref<string[]>([])
const loadingDates = ref(true)
const datesFailed = ref(false)

async function loadBookedDates() {
  loadingDates.value = true
  try {
    const res = await $fetch('/api/availability')
    bookedDates.value = res.bookedDates
    datesFailed.value = false
    if (step.value !== 'done') removeTakenDates()
  } catch {
    // The server checks the date again on submit, so booking still works without this.
    datesFailed.value = true
  } finally {
    loadingDates.value = false
  }
}

/** Drops chosen dates that someone else has booked meanwhile, and says so. */
function removeTakenDates() {
  const taken = form.dates.filter((date) => bookedDates.value.includes(date))
  if (!taken.length) return
  form.dates = form.dates.filter((date) => !taken.includes(date))
  goTo('date')
  const next = form.dates.length ? 'Your other dates are still selected.' : 'Please choose another.'
  dateError.value = `Sorry, ${formatDates(taken)} ${taken.length > 1 ? 'have' : 'has'} just been booked. ${next}`
}

watch(
  open,
  (isOpen) => {
    if (!isOpen) return
    if (step.value === 'done') step.value = 'date'
    loadBookedDates()
  },
  { immediate: true },
)

const headingRef = ref<HTMLElement | null>(null)

function focusHeading() {
  nextTick(() => headingRef.value?.focus())
}

function goTo(next: typeof step.value) {
  step.value = next
  dateError.value = ''
  failed.value = false
  focusHeading()
}

function continueToDetails() {
  if (form.dates.length) goTo('details')
  else dateError.value = 'Please choose your wedding date.'
}

function validate(): boolean {
  errors.value = validateBooking(form)
  return Object.keys(errors.value).length === 0
}

function fieldError(key: BookingErrorKey): string | undefined {
  return submitted.value ? errors.value[key] : undefined
}

// Re-validate live once the visitor has tried to submit.
watch(form, () => {
  if (submitted.value) validate()
})

const formRef = ref<HTMLFormElement | null>(null)

function focusFirstError() {
  nextTick(() => formRef.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
}

async function onSubmit() {
  if (sending.value) return
  submitted.value = true
  failed.value = false
  if (!validate()) {
    if (errors.value.dates) {
      goTo('date')
      dateError.value = errors.value.dates
    } else {
      focusFirstError()
    }
    return
  }

  sending.value = true
  try {
    await $fetch('/api/bookings', { method: 'POST', body: { ...form, website: website.value } })
    requestedDates.value = form.dates
    submitted.value = false
    Object.assign(form, { name: '', email: '', phone: '', dates: [], location: '', message: '' })
    goTo('done')
  } catch (err) {
    const { statusCode, data } = err as { statusCode?: number; data?: { data?: { errors?: BookingErrors } } }
    if (statusCode === 409) {
      await loadBookedDates()
      if (step.value === 'details') {
        goTo('date')
        dateError.value = 'Sorry, one of your dates has just been booked. Please choose again.'
      }
    } else if (statusCode === 422 && data?.data?.errors) {
      errors.value = data.data.errors
      focusFirstError()
    } else {
      failed.value = true
    }
  } finally {
    sending.value = false
  }
}

/** "Monday, 8 February 2027" for one date, "8, 9 and 12 February 2027" for several. */
function formatDates(dates: readonly string[]): string {
  const toDate = (iso: string) => new Date(`${iso}T12:00:00`)
  if (dates.length === 1) {
    return toDate(dates[0]!).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }
  const months = new Map<string, string[]>()
  for (const iso of dates) {
    const month = toDate(iso).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    months.set(month, [...(months.get(month) ?? []), String(Number(iso.slice(8)))])
  }
  const list = new Intl.ListFormat('en-IN')
  return [...months].map(([month, days]) => `${list.format(days)} ${month}`).join(' · ')
}

const several = computed(() => form.dates.length > 1)

const mailto = computed(() => {
  const lines = [`Name: ${form.name.trim()}`]
  if (form.email.trim()) lines.push(`Email: ${form.email.trim()}`)
  if (form.phone.trim()) lines.push(`Phone: ${form.phone.trim()}`)
  lines.push(`Wedding ${several.value ? 'dates' : 'date'}: ${formatDates(form.dates)}`, `Wedding location: ${form.location.trim()}`)
  if (form.message.trim()) lines.push('', form.message.trim())

  const subject = `Wedding enquiry — ${form.name.trim()}, ${formatDates(form.dates)}`
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
})
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="bk-overlay" />
      <DialogContent class="bk" :class="`bk--${step}`" @open-auto-focus.prevent="focusHeading">
        <div class="bk__side" :style="{ backgroundImage: `url('${image}')` }">
          <div class="bk__side-copy">
            <DialogTitle class="bk__title">{{ booking.title }}</DialogTitle>
            <DialogDescription class="bk__intro">{{ booking.body }}</DialogDescription>
          </div>
        </div>

        <div class="bk__main">
          <div class="bk__top">
            <ol v-if="step !== 'done'" class="bk__steps">
              <li :aria-current="step === 'date' ? 'step' : undefined">Date</li>
              <li :aria-current="step === 'details' ? 'step' : undefined">Details</li>
            </ol>
            <DialogClose class="bk__close" aria-label="Close booking">
              <span aria-hidden="true">×</span>
            </DialogClose>
          </div>

          <!-- Step 1: date -->
          <template v-if="step === 'date'">
            <div class="bk__body">
              <h3 ref="headingRef" tabindex="-1" class="bk__heading">When is your wedding?</h3>
              <BookingCalendar
                v-model="form.dates"
                :booked-dates="bookedDates"
                :loading="loadingDates"
                @update:model-value="dateError = ''"
              />
              <p v-if="datesFailed" class="bk__note">
                We couldn’t load the booked dates. You can still choose your dates and we’ll check them for you.
              </p>
            </div>
            <div class="bk__foot">
              <p class="bk__foot-text" role="status">
                <span v-if="dateError" class="bk__error">{{ dateError }}</span>
                <template v-else-if="form.dates.length">{{ formatDates(form.dates) }}</template>
                <template v-else>Choose one or more dates</template>
              </p>
              <button type="button" class="btn btn--primary" @click="continueToDetails">
                Continue
                <span class="btn__arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </template>

          <!-- Step 2: details -->
          <form v-else-if="step === 'details'" ref="formRef" class="bk__form" novalidate @submit.prevent="onSubmit">
            <div class="bk__body">
              <h3 ref="headingRef" tabindex="-1" class="bk__heading">Tell us about you both</h3>
              <p class="bk__date">
                {{ formatDates(form.dates) }}
                <button type="button" class="bk__change" @click="goTo('date')">
                  Change<span class="visually-hidden"> dates</span>
                </button>
              </p>

              <div class="bk__fields">
                <div class="bk-field">
                  <label for="bk-name">Your name</label>
                  <input
                    id="bk-name"
                    v-model="form.name"
                    type="text"
                    name="name"
                    autocomplete="name"
                    required
                    :aria-invalid="!!fieldError('name')"
                    :aria-describedby="fieldError('name') ? 'bk-e-name' : undefined"
                  />
                  <p v-if="fieldError('name')" id="bk-e-name" class="bk__error">{{ fieldError('name') }}</p>
                </div>

                <div class="bk-field">
                  <label for="bk-location">Wedding location</label>
                  <input
                    id="bk-location"
                    v-model="form.location"
                    type="text"
                    name="location"
                    autocomplete="address-level2"
                    placeholder="e.g. Guruvayur, Thrissur"
                    required
                    :aria-invalid="!!fieldError('location')"
                    :aria-describedby="fieldError('location') ? 'bk-e-location' : undefined"
                  />
                  <p v-if="fieldError('location')" id="bk-e-location" class="bk__error">{{ fieldError('location') }}</p>
                </div>

                <div class="bk-field">
                  <label for="bk-phone">Phone</label>
                  <input
                    id="bk-phone"
                    v-model="form.phone"
                    type="tel"
                    name="phone"
                    autocomplete="tel"
                    :aria-invalid="!!(fieldError('phone') || fieldError('contact'))"
                    :aria-describedby="fieldError('phone') ? 'bk-e-phone' : 'bk-contact'"
                  />
                  <p v-if="fieldError('phone')" id="bk-e-phone" class="bk__error">{{ fieldError('phone') }}</p>
                </div>

                <div class="bk-field">
                  <label for="bk-email">Email</label>
                  <input
                    id="bk-email"
                    v-model="form.email"
                    type="email"
                    name="email"
                    autocomplete="email"
                    :aria-invalid="!!(fieldError('email') || fieldError('contact'))"
                    :aria-describedby="fieldError('email') ? 'bk-e-email' : 'bk-contact'"
                  />
                  <p v-if="fieldError('email')" id="bk-e-email" class="bk__error">{{ fieldError('email') }}</p>
                </div>

                <p id="bk-contact" class="bk__contact" :class="fieldError('contact') ? 'bk__error' : 'bk__note'">
                  {{ fieldError('contact') ?? 'Phone or email, whichever you prefer. We need at least one.' }}
                </p>

                <div class="bk-field bk-field--wide">
                  <label for="bk-message">A little about your wedding <span>(optional)</span></label>
                  <textarea
                    id="bk-message"
                    v-model="form.message"
                    name="message"
                    rows="3"
                    :maxlength="BOOKING_LIMITS.message"
                  />
                </div>
              </div>

              <div class="visually-hidden" aria-hidden="true">
                <label for="bk-website">Leave this empty</label>
                <input id="bk-website" v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" />
              </div>
            </div>

            <div class="bk__foot">
              <p class="bk__foot-text" role="status">
                <span v-if="failed" class="bk__error">
                  Sorry, we couldn’t send your request. Please try again, or <a :href="mailto">email it to us</a>.
                </span>
                <template v-else>Your {{ several ? 'dates are' : 'date is' }} booked once we confirm with you.</template>
              </p>
              <button type="submit" class="btn btn--primary" :aria-disabled="sending">
                {{ sending ? 'Sending…' : several ? 'Request these dates' : 'Request this date' }}
              </button>
            </div>
          </form>

          <!-- Done -->
          <div v-else class="bk__done">
            <svg class="bk__tick" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <circle cx="32" cy="32" r="30" />
              <path d="m21 33 8 8 15-17" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <h3 ref="headingRef" tabindex="-1" class="bk__heading">Thank you. We’ve received your request.</h3>
            <p class="bk__done-date">{{ formatDates(requestedDates) }}</p>
            <p>We’ll be in touch soon to confirm.</p>
            <div class="bk__done-actions">
              <button type="button" class="btn btn--primary" @click="open = false">Done</button>
              <a :href="instagram.url" class="text-link" target="_blank" rel="noopener noreferrer">
                See us on Instagram<span class="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<!-- Not scoped: the dialog is rendered at the end of <body>, outside this component. -->
<style>
.bk-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgb(41 20 22 / 0.62);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.bk {
  position: fixed;
  inset: 0;
  z-index: 101;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  width: min(960px, 100vw - 40px);
  height: min(664px, 100dvh - 40px);
  margin: auto;
  overflow: hidden;
  border-radius: 14px;
  background: var(--color-ivory);
  box-shadow: 0 40px 90px -30px rgb(41 10 14 / 0.6);
}

.bk:focus {
  outline: none;
}

.bk-overlay[data-state='open'] {
  animation: bk-fade 220ms var(--ease);
}

.bk-overlay[data-state='closed'] {
  animation: bk-fade 160ms var(--ease) reverse forwards;
}

.bk[data-state='open'] {
  animation: bk-rise 320ms var(--ease);
}

.bk[data-state='closed'] {
  animation: bk-rise 160ms var(--ease) reverse forwards;
}

@keyframes bk-fade {
  from {
    opacity: 0;
  }
}

@keyframes bk-rise {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}

/* ---------- Photo panel ---------- */

.bk__side {
  position: relative;
  display: flex;
  align-items: flex-end;
  background: var(--color-burgundy-dark) 50% 25% / cover no-repeat;
}

.bk__side::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(70 10 18 / 0.94) 6%, rgb(89 16 25 / 0.62) 34%, rgb(89 16 25 / 0) 66%);
}

.bk__side-copy {
  position: relative;
  padding: 36px;
  color: var(--color-ivory);
}

.bk__title {
  font-family: var(--font-serif);
  font-size: 2.5rem;
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.bk__intro {
  margin-top: 12px;
  max-width: 30ch;
  line-height: 1.5;
  color: rgb(249 245 238 / 0.88);
}

/* ---------- Main panel ---------- */

.bk__main,
.bk__form {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.bk__form {
  flex: 1;
}

.bk__top {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 16px 20px 0 36px;
}

.bk__steps {
  display: flex;
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

.bk__steps li {
  padding-bottom: 4px;
  border-bottom: 2px solid transparent;
}

.bk__steps li[aria-current] {
  border-color: var(--color-gold);
  font-weight: 500;
  color: var(--color-burgundy);
}

.bk__close {
  width: 44px;
  height: 44px;
  margin-left: auto;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--color-burgundy);
  font-size: 1.7rem;
  line-height: 1;
  cursor: pointer;
  transition: background-color var(--dur) var(--ease);
}

.bk__close:hover {
  background: var(--color-ivory-deep);
}

.bk__body {
  flex: 1;
  min-height: 0;
  padding: 8px 36px 20px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.bk__heading {
  font-family: var(--font-serif);
  font-size: 2rem;
  font-weight: 500;
  line-height: 1.15;
  color: var(--color-burgundy);
  text-wrap: balance;
}

.bk__heading:focus {
  outline: none;
  box-shadow: none;
}

.bk .cal {
  margin-top: 12px;
}

.bk__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 16px 36px;
  border-top: 1px solid var(--color-border);
}

.bk__foot .btn {
  flex: none;
}

.bk__foot-text {
  font-size: 0.92rem;
  line-height: 1.4;
  color: var(--color-text-muted);
}

.bk__note {
  font-size: 0.88rem;
  color: var(--color-text-muted);
}

.bk__error {
  font-size: 0.88rem;
  line-height: 1.4;
  color: #a3172a;
}

.bk__error a {
  color: inherit;
}

/* ---------- Details ---------- */

.bk__date {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 14px;
  align-items: center;
}

.bk__change {
  min-height: 32px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-burgundy);
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 4px;
  cursor: pointer;
}

.bk__fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 18px;
  align-items: start;
  margin-top: 14px;
}

.bk-field {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.bk-field--wide,
.bk__contact {
  grid-column: 1 / -1;
}

.bk__contact {
  margin-top: -8px;
}

.bk-field label {
  font-size: 0.92rem;
  font-weight: 500;
}

.bk-field label span {
  font-weight: 400;
  color: var(--color-text-muted);
}

.bk-field input,
.bk-field textarea {
  width: 100%;
  min-height: 48px;
  padding: 11px 14px;
  border: 1px solid #b9a798;
  border-radius: var(--radius);
  background: #fffdf9;
  font-size: 1rem;
}

.bk-field textarea {
  min-height: 92px;
  resize: vertical;
}

.bk-field ::placeholder {
  color: #85786f;
}

.bk-field input:focus-visible,
.bk-field textarea:focus-visible {
  border-color: var(--color-burgundy);
  border-radius: var(--radius);
  box-shadow: 0 0 0 1px var(--color-burgundy);
}

.bk-field [aria-invalid='true'] {
  border-color: #a3172a;
}

/* ---------- Done ---------- */

.bk__done {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 0 36px 60px;
  overflow-y: auto;
}

.bk__tick {
  width: 60px;
  margin-bottom: 8px;
  color: var(--color-gold-text);
}

.bk__done-date {
  font-weight: 500;
}

.bk__done-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 28px;
  margin-top: 16px;
}

/* ---------- Phones: full screen, photo becomes a banner ---------- */

@media (max-width: 759px) {
  .bk {
    grid-template-rows: auto minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
    height: 100dvh;
    border-radius: 0;
  }

  .bk__side {
    height: clamp(80px, 12dvh, 140px);
    background-position: 50% 22%;
  }

  .bk__side::before {
    background: linear-gradient(to top, rgb(70 10 18 / 0.9), rgb(89 16 25 / 0.25));
  }

  /* The form needs the room, especially with the keyboard open. */
  .bk--details .bk__side {
    height: 0;
    overflow: hidden;
  }

  .bk__side-copy {
    padding: 14px 20px;
  }

  .bk__title {
    font-size: 1.8rem;
  }

  .bk__intro {
    display: none;
  }

  .bk__top {
    padding: 8px 10px 0 20px;
  }

  .bk__body {
    padding: 4px 20px 16px;
  }

  .bk__heading {
    font-size: 1.7rem;
  }

  .bk__fields {
    grid-template-columns: minmax(0, 1fr);
  }

  .bk__foot {
    gap: 14px;
    padding: 12px 20px max(12px, env(safe-area-inset-bottom));
  }

  .bk__foot .btn {
    padding-inline: 20px;
  }

  .bk__done {
    padding-inline: 20px;
  }
}
</style>
