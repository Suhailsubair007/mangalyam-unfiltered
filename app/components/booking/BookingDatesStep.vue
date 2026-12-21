<script setup lang="ts">
import { bookingCopy } from '~/data/booking'

const { dates: copy } = bookingCopy
const { availability, form, datesError, confirmDates } = useBooking()
const { bookedDates, isLoading, hasFailed } = availability
</script>

<template>
  <BookingStep :heading="copy.heading">
    <BookingCalendar
      v-model="form.dates"
      :booked-dates="bookedDates"
      :loading="isLoading"
      @update:model-value="datesError = ''"
    />
    <p v-if="hasFailed" class="form-note">{{ copy.availabilityFailed }}</p>

    <template #status>
      <span v-if="datesError" class="form-error">{{ datesError }}</span>
      <template v-else>{{ formatDates(form.dates) || copy.empty }}</template>
    </template>
    <template #action>
      <button type="button" class="btn btn--primary" @click="confirmDates">
        {{ copy.submit }}
        <span class="btn__arrow" aria-hidden="true">→</span>
      </button>
    </template>
  </BookingStep>
</template>
