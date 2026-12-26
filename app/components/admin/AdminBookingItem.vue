<script setup lang="ts">
import { adminCopy } from '~/data/admin'

const DATE_TAKEN_STATUS = 409
const { booking: copy, statuses } = adminCopy

const props = defineProps<{
  booking: AdminBooking
  /** Dates that another confirmed booking already has. */
  conflicts: string[]
  setStatus: (id: string, status: BookingStatus) => Promise<void>
}>()

const savingStatus = ref<BookingStatus>()
const isSaving = computed(() => !!savingStatus.value)
const isConfirmingCancel = ref(false)
const error = ref('')

const createdOn = computed(() => {
  const date = new Date(props.booking.created_at).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return props.booking.source === 'admin' ? copy.added(date) : copy.received(date)
})

/** The first date as a small calendar tile. */
const tile = computed(() => {
  const [first = '', ...others] = props.booking.event_dates
  const date = new Date(`${first}T12:00:00`)
  return {
    month: date.toLocaleDateString('en-IN', { month: 'short' }),
    day: date.getDate(),
    more: others.length,
  }
})

async function changeTo(status: BookingStatus) {
  if (isSaving.value) return
  savingStatus.value = status
  error.value = ''
  try {
    await props.setStatus(props.booking.id, status)
    isConfirmingCancel.value = false
  } catch (failure) {
    const { statusCode } = failure as { statusCode?: number }
    error.value = statusCode === DATE_TAKEN_STATUS ? copy.dateTaken : copy.saveFailed
  } finally {
    savingStatus.value = undefined
  }
}
</script>

<template>
  <li class="item" :aria-busy="isSaving">
    <div class="item__tile" aria-hidden="true">
      <span class="item__month">{{ tile.month }}</span>
      <span class="item__day">{{ tile.day }}</span>
      <span v-if="tile.more" class="item__more">+{{ tile.more }}</span>
    </div>

    <div class="item__main">
      <div class="item__title">
        <h2 class="item__name">{{ booking.name }}</h2>
        <span class="item__status" :class="`item__status--${booking.status}`">
          {{ statuses[booking.status] }}
        </span>
      </div>
      <p class="item__dates">{{ formatDates(booking.event_dates) }}</p>
      <dl class="item__details">
        <div v-if="booking.location">
          <dt>{{ copy.location }}</dt>
          <dd>{{ booking.location }}</dd>
        </div>
        <div v-if="booking.phone">
          <dt>{{ copy.phone }}</dt>
          <dd>
            <a :href="`tel:${booking.phone.replace(/[^\d+]/g, '')}`">{{ booking.phone }}</a>
          </dd>
        </div>
        <div v-if="booking.email">
          <dt>{{ copy.email }}</dt>
          <dd>
            <a :href="`mailto:${encodeURIComponent(booking.email)}`">{{ booking.email }}</a>
          </dd>
        </div>
        <div v-if="booking.message" class="item__message">
          <dt>{{ copy.message }}</dt>
          <dd>{{ booking.message }}</dd>
        </div>
      </dl>
      <p class="form-note">{{ createdOn }}</p>
    </div>

    <div class="item__side">
      <p v-if="conflicts.length" class="form-error">{{ copy.conflict(formatDates(conflicts)) }}</p>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>

      <div v-if="isConfirmingCancel" class="item__actions">
        <p class="item__question">{{ copy.cancelQuestion }}</p>
        <button type="button" class="btn btn--primary" @click="changeTo('cancelled')">
          <AdminSpinner v-if="savingStatus === 'cancelled'" />
          {{ copy.cancelYes }}
        </button>
        <button type="button" class="btn btn--outline" @click="isConfirmingCancel = false">
          {{ copy.cancelNo }}
        </button>
      </div>
      <div v-else class="item__actions">
        <template v-if="booking.status === 'pending'">
          <button
            v-if="!conflicts.length"
            type="button"
            class="btn btn--primary"
            @click="changeTo('confirmed')"
          >
            <AdminSpinner v-if="savingStatus === 'confirmed'" />
            {{ copy.approve }}
          </button>
          <button type="button" class="btn btn--outline" @click="changeTo('declined')">
            <AdminSpinner v-if="savingStatus === 'declined'" />
            {{ copy.decline }}
          </button>
        </template>
        <button
          v-else-if="booking.status === 'confirmed'"
          type="button"
          class="btn btn--outline"
          @click="isConfirmingCancel = true"
        >
          {{ copy.cancel }}
        </button>
        <button v-else type="button" class="btn btn--outline" @click="changeTo('pending')">
          <AdminSpinner v-if="savingStatus === 'pending'" />
          {{ copy.reopen }}
        </button>
      </div>
    </div>
  </li>
</template>

<style scoped>
.item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(0, auto);
  gap: 16px 20px;
  padding: 20px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-field);
}

/* ---------- Date tile ---------- */

.item__tile {
  display: grid;
  align-content: start;
  justify-items: center;
  width: 60px;
}

.item__month,
.item__day {
  width: 100%;
  text-align: center;
}

.item__month {
  padding-block: 3px;
  border-radius: var(--radius) var(--radius) 0 0;
  background: var(--color-burgundy);
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-ivory);
}

.item__day {
  padding-block: 7px;
  border: 1px solid var(--color-border);
  border-top: 0;
  border-radius: 0 0 var(--radius) var(--radius);
  font-size: 1.4rem;
  font-weight: 600;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.item__more {
  margin-top: 4px;
  font-size: 0.82rem;
  color: var(--color-text-muted);
}

/* ---------- Details ---------- */

.item__main {
  display: grid;
  gap: 6px;
  align-content: start;
  overflow-wrap: anywhere;
}

.item__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
}

.item__name {
  font-family: var(--font-sans);
  font-size: 1.12rem;
  font-weight: 600;
  line-height: 1.3;
}

.item__status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--color-ivory-deep);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.item__status::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentcolor;
}

.item__status--pending {
  background: rgb(200 165 102 / 0.24);
  color: #6b5021;
}

.item__status--confirmed {
  background: #e0ebdf;
  color: #2c5a36;
}

.item__details {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 28px;
  margin: 8px 0 4px;
}

.item__details dt {
  font-size: 0.82rem;
  color: var(--color-text-muted);
}

.item__details dd {
  margin: 0;
}

.item__details a {
  text-decoration-color: var(--color-field-border);
  text-underline-offset: 4px;
}

.item__details a:hover {
  color: var(--color-burgundy);
  text-decoration-color: currentcolor;
}

.item__message {
  flex-basis: 100%;
  max-width: 70ch;
  white-space: pre-line;
}

/* ---------- Actions ---------- */

.item__side {
  display: grid;
  gap: 10px;
  align-content: start;
  justify-items: end;
  max-width: 300px;
  text-align: right;
}

.item__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.item__actions .btn {
  gap: 8px;
  min-height: 44px;
  padding: 10px 18px;
  font-size: 0.95rem;
}

.item[aria-busy='true'] .btn {
  cursor: progress;
}

.item__question {
  flex-basis: 100%;
}

@media (max-width: 759px) {
  .item {
    grid-template-columns: auto minmax(0, 1fr);
    gap: 16px;
    padding: 16px;
  }

  .item__side {
    grid-column: 1 / -1;
    justify-items: stretch;
    max-width: none;
    text-align: left;
  }

  .item__actions .btn {
    flex: 1;
  }
}
</style>
