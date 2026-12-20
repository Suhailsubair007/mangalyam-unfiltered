<script setup lang="ts">
import { site } from '~/data/site'

const { booking, email, instagram } = site

const form = reactive<BookingInput>({
  name: '',
  email: '',
  phone: '',
  date: '',
  location: '',
  message: '',
})

const website = ref('') // Hidden spam trap, see server/api/bookings.post.ts
const errors = ref<BookingErrors>({})
const submitted = ref(false)
const sending = ref(false)
const failed = ref(false)
const requestedDate = ref('')

const bookedDates = ref<string[]>([])
const loadingDates = ref(true)
const datesFailed = ref(false)

async function loadBookedDates() {
  loadingDates.value = true
  try {
    const res = await $fetch('/api/availability')
    bookedDates.value = res.bookedDates
    datesFailed.value = false
  } catch {
    // The server checks the date again on submit, so the form still works without this.
    datesFailed.value = true
  } finally {
    loadingDates.value = false
  }
}

onMounted(loadBookedDates)

function validate(): boolean {
  errors.value = validateBooking(form)
  return Object.keys(errors.value).length === 0
}

function fieldError(key: BookingErrorKey): string | undefined {
  return submitted.value ? errors.value[key] : undefined
}

function formatDate(value: string): string {
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return value
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function buildMailto(): string {
  const lines = [`Name: ${form.name.trim()}`]
  if (form.email.trim()) lines.push(`Email: ${form.email.trim()}`)
  if (form.phone.trim()) lines.push(`Phone: ${form.phone.trim()}`)
  lines.push(`Wedding date: ${formatDate(form.date)}`, `Wedding location: ${form.location.trim()}`)
  if (form.message.trim()) lines.push('', form.message.trim())

  const subject = `Wedding enquiry — ${form.name.trim()}, ${formatDate(form.date)}`
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
}

const formRef = ref<HTMLFormElement | null>(null)

function focusFirstError() {
  nextTick(() => {
    formRef.value
      ?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]:not(:disabled)')
      ?.focus()
  })
}

async function onSubmit() {
  if (sending.value) return
  submitted.value = true
  failed.value = false
  requestedDate.value = ''
  if (!validate()) return focusFirstError()

  sending.value = true
  try {
    await $fetch('/api/bookings', { method: 'POST', body: { ...form, website: website.value } })
    requestedDate.value = form.date
    submitted.value = false
    Object.assign(form, { name: '', email: '', phone: '', date: '', location: '', message: '' })
  } catch (err) {
    const { statusCode, data } = err as { statusCode?: number; data?: { data?: { errors?: BookingErrors } } }
    if (statusCode === 409) {
      await loadBookedDates()
      form.date = ''
      await nextTick() // let the live re-validation run before setting a clearer message
      errors.value = { date: 'Sorry, that date has just been booked. Please choose another.' }
      focusFirstError()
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

// Re-validate live once the user has tried to submit.
watch(form, () => {
  if (submitted.value) validate()
})
</script>

<template>
  <section id="book" class="book section" aria-labelledby="book-title">
    <div class="book__inner container">
      <div class="book__intro">
        <p class="section-label section-label--light"><span class="section-label__num">04</span>Book your date</p>
        <h2 id="book-title" class="heading book__title">{{ booking.title }}</h2>
        <p class="book__body">{{ booking.body }}</p>

        <dl class="book__contact">
          <div>
            <dt>Email</dt>
            <dd><a :href="`mailto:${email}`">{{ email }}</a></dd>
          </div>
          <div>
            <dt>Instagram</dt>
            <dd>
              <a :href="instagram.url" class="book__social" target="_blank" rel="noopener noreferrer">
                <InstagramIcon :size="18" />
                {{ instagram.handle }}<span class="visually-hidden"> (opens in a new tab)</span>
              </a>
            </dd>
          </div>
        </dl>
      </div>

      <form ref="formRef" class="book__form" novalidate @submit.prevent="onSubmit">
        <p class="book__required-note">Fields marked <span aria-hidden="true">*</span><span class="visually-hidden">with an asterisk</span> are required.</p>

        <div class="field">
          <label for="f-name">Your name <span aria-hidden="true">*</span></label>
          <input
            id="f-name"
            v-model="form.name"
            type="text"
            name="name"
            autocomplete="name"
            required
            :aria-invalid="!!fieldError('name')"
            :aria-describedby="fieldError('name') ? 'e-name' : undefined"
          />
          <p v-if="fieldError('name')" id="e-name" class="field__error">{{ fieldError('name') }}</p>
        </div>

        <fieldset class="field-group" :aria-describedby="fieldError('contact') ? 'e-contact' : 'h-contact'">
          <legend>How can we reach you? <span aria-hidden="true">*</span></legend>
          <p id="h-contact" class="field-group__hint">Email or phone — at least one.</p>
          <div class="field-row">
            <div class="field">
              <label for="f-email">Email</label>
              <input
                id="f-email"
                v-model="form.email"
                type="email"
                name="email"
                autocomplete="email"
                inputmode="email"
                :aria-invalid="!!(fieldError('email') || fieldError('contact'))"
                :aria-describedby="fieldError('email') ? 'e-email' : undefined"
              />
              <p v-if="fieldError('email')" id="e-email" class="field__error">{{ fieldError('email') }}</p>
            </div>
            <div class="field">
              <label for="f-phone">Phone <span class="field__optional">(optional)</span></label>
              <input
                id="f-phone"
                v-model="form.phone"
                type="tel"
                name="phone"
                autocomplete="tel"
                inputmode="tel"
                :aria-invalid="!!fieldError('phone')"
                :aria-describedby="fieldError('phone') ? 'e-phone' : undefined"
              />
              <p v-if="fieldError('phone')" id="e-phone" class="field__error">{{ fieldError('phone') }}</p>
            </div>
          </div>
          <p v-if="fieldError('contact')" id="e-contact" class="field__error">{{ fieldError('contact') }}</p>
        </fieldset>

        <div class="field">
          <p class="field__label">Wedding date <span aria-hidden="true">*</span></p>
          <BookingCalendar
            v-model="form.date"
            :booked-dates="bookedDates"
            :loading="loadingDates"
            :invalid="!!fieldError('date')"
            :describedby="fieldError('date') ? 'e-date' : 'h-date'"
          />
          <p id="h-date" class="field__hint" aria-live="polite">
            <template v-if="form.date">Your date: {{ formatDate(form.date) }}</template>
            <template v-else-if="datesFailed">
              We couldn’t load the booked dates. You can still choose a date and we’ll check it for you.
            </template>
            <template v-else>Choose an available date.</template>
          </p>
          <p v-if="fieldError('date')" id="e-date" class="field__error">{{ fieldError('date') }}</p>
        </div>

        <div class="field">
          <label for="f-location">Wedding location <span aria-hidden="true">*</span></label>
          <input
            id="f-location"
            v-model="form.location"
            type="text"
            name="location"
            autocomplete="address-level2"
            placeholder="e.g. Guruvayur, Thrissur"
            required
            :aria-invalid="!!fieldError('location')"
            :aria-describedby="fieldError('location') ? 'e-location' : undefined"
          />
          <p v-if="fieldError('location')" id="e-location" class="field__error">{{ fieldError('location') }}</p>
        </div>

        <div class="field">
          <label for="f-message">A little about your wedding <span class="field__optional">(optional)</span></label>
          <textarea id="f-message" v-model="form.message" name="message" rows="4" :maxlength="BOOKING_LIMITS.message" />
          <p v-if="fieldError('message')" class="field__error">{{ fieldError('message') }}</p>
        </div>

        <div class="visually-hidden" aria-hidden="true">
          <label for="f-website">Leave this empty</label>
          <input id="f-website" v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" />
        </div>

        <div class="book__submit">
          <button type="submit" class="btn btn--gold" :aria-disabled="sending">
            {{ sending ? 'Sending…' : 'Request this date' }}
            <span class="btn__arrow" aria-hidden="true">→</span>
          </button>
          <p class="book__submit-note">
            We save these details only to reply to your request. Your date is booked once we confirm it with you.
          </p>
        </div>

        <div role="status" aria-live="polite">
          <p v-if="requestedDate" class="book__status">
            Thank you! We’ve received your request for {{ formatDate(requestedDate) }} and will be in touch to confirm.
          </p>
          <p v-else-if="failed" class="book__status">
            Sorry, we couldn’t send your request. Please try again, or
            <a :href="buildMailto()">email it to us instead</a>.
          </p>
        </div>
      </form>
    </div>
  </section>
</template>

<style scoped>
.book {
  background: var(--color-burgundy);
  color: var(--color-ivory);
}

.book__inner {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: clamp(40px, 7vw, 112px);
  align-items: start;
}

.book__title {
  margin-top: 16px;
  color: var(--color-ivory);
  max-width: 14ch;
}

.book__body {
  margin-top: 18px;
  max-width: 36ch;
  font-size: clamp(1rem, 0.96rem + 0.2vw, 1.1rem);
  color: rgb(249 245 238 / 0.82);
}

.book__contact {
  display: grid;
  gap: 18px;
  margin: clamp(32px, 4vw, 48px) 0 0;
  padding-top: 28px;
  border-top: 1px solid rgb(249 245 238 / 0.18);
}

.book__contact dt {
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-gold);
}

.book__contact dd {
  margin: 4px 0 0;
  overflow-wrap: anywhere;
}

.book a {
  color: var(--color-ivory);
  text-decoration-color: rgb(200 165 102 / 0.7);
  text-underline-offset: 4px;
}

.book__social {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.book a:hover {
  text-decoration-color: var(--color-gold);
}

.book :focus-visible {
  box-shadow: 0 0 0 2px var(--color-burgundy), 0 0 0 4px var(--color-gold);
}

/* ---------- Form ---------- */

.book__form {
  display: grid;
  gap: 22px;
}

.book__required-note {
  font-size: 0.86rem;
  color: rgb(249 245 238 / 0.7);
}

.field {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.field-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px 20px;
}

.field-group {
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}

.field-group legend {
  padding: 0;
  font-size: 0.95rem;
  font-weight: 500;
}

.field-group__hint {
  margin: 4px 0 14px;
  font-size: 0.86rem;
  color: rgb(249 245 238 / 0.7);
}

.field-group > .field__error {
  margin-top: 10px;
}

.field label,
.field__label {
  font-size: 0.95rem;
  font-weight: 500;
}

.field__optional {
  font-weight: 400;
  color: rgb(249 245 238 / 0.65);
}

.field input,
.field textarea {
  width: 100%;
  min-height: 50px;
  padding: 12px 14px;
  border: 1px solid rgb(249 245 238 / 0.28);
  border-radius: var(--radius);
  background: rgb(249 245 238 / 0.06);
  color: var(--color-ivory);
  font-size: 1rem;
  transition:
    border-color var(--dur) var(--ease),
    background-color var(--dur) var(--ease);
  color-scheme: dark;
}

.field textarea {
  resize: vertical;
  min-height: 120px;
}

.field input::placeholder,
.field textarea::placeholder {
  color: rgb(249 245 238 / 0.45);
}

.field input:hover,
.field textarea:hover {
  border-color: rgb(249 245 238 / 0.5);
}

.field input:focus-visible,
.field textarea:focus-visible {
  border-color: var(--color-gold);
  background: rgb(249 245 238 / 0.1);
  box-shadow: 0 0 0 1px var(--color-gold);
  border-radius: var(--radius);
}

.field input[aria-invalid='true'] {
  border-color: #f0b4a8;
}

.field__hint {
  font-size: 0.9rem;
  color: rgb(249 245 238 / 0.8);
}

.field__error {
  font-size: 0.88rem;
  color: #ffd2c7;
}

.field__error::before {
  content: '! ';
  font-weight: 600;
}

.book__submit {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 24px;
  margin-top: 6px;
}

.book__submit-note {
  flex: 1 1 240px;
  font-size: 0.86rem;
  color: rgb(249 245 238 / 0.7);
}

.book__status {
  padding: 14px 16px;
  border-left: 2px solid var(--color-gold);
  background: rgb(249 245 238 / 0.06);
  font-size: 0.95rem;
}

@media (max-width: 899px) {
  .book__inner {
    grid-template-columns: minmax(0, 1fr);
  }

  .book__title {
    max-width: none;
  }
}

@media (max-width: 559px) {
  .field-row {
    grid-template-columns: minmax(0, 1fr);
  }

  .book__submit .btn {
    width: 100%;
  }
}
</style>
