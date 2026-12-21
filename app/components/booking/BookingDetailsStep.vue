<script setup lang="ts">
import { bookingCopy } from '~/data/booking'

const { details: copy } = bookingCopy
const { form, status, errors, goTo, submit } = useBooking()

const isSending = computed(() => status.value === 'sending')
const submitLabel = computed(() =>
  isSending.value ? copy.sending : copy.submit(form.dates.length),
)

async function onSubmit(event: Event) {
  const formElement = event.currentTarget as HTMLFormElement
  await submit()
  await nextTick()
  formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
}
</script>

<template>
  <BookingStep as="form" :heading="copy.heading" novalidate @submit.prevent="onSubmit">
    <p class="details__dates">
      {{ formatDates(form.dates) }}
      <button type="button" class="details__change" @click="goTo('dates')">
        {{ copy.changeDates }}
        <span class="visually-hidden">{{ copy.changeDatesContext }}</span>
      </button>
    </p>

    <div class="details__fields">
      <BookingField
        v-model="form.name"
        name="name"
        type="text"
        autocomplete="name"
        required
        :label="copy.name"
        :error="errors.name"
      />
      <BookingField
        v-model="form.location"
        name="location"
        type="text"
        autocomplete="address-level2"
        required
        :label="copy.location"
        :placeholder="copy.locationPlaceholder"
        :error="errors.location"
      />
      <BookingField
        v-model="form.phone"
        name="phone"
        type="tel"
        autocomplete="tel"
        hint-id="booking-contact"
        :label="copy.phone"
        :error="errors.phone"
        :invalid="!!errors.contact"
      />
      <BookingField
        v-model="form.email"
        name="email"
        type="email"
        autocomplete="email"
        hint-id="booking-contact"
        :label="copy.email"
        :error="errors.email"
        :invalid="!!errors.contact"
      />
      <p
        id="booking-contact"
        class="details__contact"
        :class="errors.contact ? 'form-error' : 'form-note'"
      >
        {{ errors.contact ?? copy.contactHint }}
      </p>
      <BookingField
        v-model="form.message"
        name="message"
        multiline
        rows="3"
        :maxlength="BOOKING_LIMITS.message"
        :label="copy.message"
        :label-note="copy.optional"
        :error="errors.message"
      />
    </div>

    <div class="visually-hidden" aria-hidden="true">
      <label for="booking-website">{{ copy.honeypot }}</label>
      <input
        id="booking-website"
        v-model="form.website"
        type="text"
        name="website"
        tabindex="-1"
        autocomplete="off"
      />
    </div>

    <template #status>
      <span v-if="status === 'failed'" class="form-error">
        {{ copy.failed }} <a :href="bookingEmailLink(form)">{{ copy.failedLink }}</a>.
      </span>
      <template v-else>{{ copy.confirmation(form.dates.length) }}</template>
    </template>
    <template #action>
      <button type="submit" class="btn btn--primary" :aria-disabled="isSending">
        {{ submitLabel }}
      </button>
    </template>
  </BookingStep>
</template>

<style scoped>
.details__dates {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 14px;
  align-items: center;
}

.details__change {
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

.details__fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 18px;
  align-items: start;
  margin-top: 14px;
}

.details__contact {
  grid-column: 1 / -1;
  margin-top: -8px;
}

@media (max-width: 759px) {
  .details__fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
