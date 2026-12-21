<script setup lang="ts">
import { DialogClose } from 'reka-ui'
import { bookingCopy } from '~/data/booking'
import { site } from '~/data/site'

const { done: copy } = bookingCopy
const { requestedDates } = useBooking()
</script>

<template>
  <div class="done">
    <svg
      class="done__tick"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" />
      <path d="m21 33 8 8 15-17" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <BookingHeading>{{ copy.heading }}</BookingHeading>
    <p class="done__dates">{{ formatDates(requestedDates) }}</p>
    <p>{{ copy.body }}</p>
    <div class="done__actions">
      <DialogClose class="btn btn--primary">{{ copy.submit }}</DialogClose>
      <ExternalLink :href="site.instagram.url" class="text-link">
        {{ copy.instagramLink }}
      </ExternalLink>
    </div>
  </div>
</template>

<style scoped>
.done {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 0 36px 60px;
  overflow-y: auto;
}

.done__tick {
  width: 60px;
  margin-bottom: 8px;
  color: var(--color-gold-text);
}

.done__dates {
  font-weight: 500;
}

.done__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 28px;
  margin-top: 16px;
}

@media (max-width: 759px) {
  .done {
    padding-inline: 20px;
  }
}
</style>
