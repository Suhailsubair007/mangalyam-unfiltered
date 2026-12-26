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

const isSaving = ref(false)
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

async function changeTo(status: BookingStatus) {
  if (isSaving.value) return
  isSaving.value = true
  error.value = ''
  try {
    await props.setStatus(props.booking.id, status)
    isConfirmingCancel.value = false
  } catch (failure) {
    const { statusCode } = failure as { statusCode?: number }
    error.value = statusCode === DATE_TAKEN_STATUS ? copy.dateTaken : copy.saveFailed
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <li class="item" :aria-busy="isSaving">
    <div class="item__main">
      <p class="item__dates">{{ formatDates(booking.event_dates) }}</p>
      <div class="item__title">
        <h2 class="item__name">{{ booking.name }}</h2>
        <span class="item__status" :class="`item__status--${booking.status}`">
          {{ statuses[booking.status] }}
        </span>
      </div>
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
            {{ copy.approve }}
          </button>
          <button type="button" class="btn btn--outline" @click="changeTo('declined')">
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
          {{ copy.reopen }}
        </button>
      </div>
    </div>
  </li>
</template>

<style scoped>
.item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(200px, 300px);
  gap: 20px 32px;
  padding-block: 24px;
  border-bottom: 1px solid var(--color-border);
}

.item__main {
  display: grid;
  gap: 8px;
  overflow-wrap: anywhere;
}

.item__dates {
  font-weight: 600;
}

.item__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
}

.item__name {
  font-family: var(--font-serif);
  font-size: 1.6rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--color-burgundy);
}

.item__status {
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--color-ivory-deep);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--color-text-muted);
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
  gap: 8px 28px;
  margin: 0;
}

.item__details dt {
  font-size: 0.82rem;
  color: var(--color-text-muted);
}

.item__details dd {
  margin: 0;
}

.item__message {
  flex-basis: 100%;
  max-width: 70ch;
  white-space: pre-line;
}

.item__side {
  display: grid;
  gap: 10px;
  align-content: start;
  justify-items: end;
  text-align: right;
}

.item__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.item__actions .btn {
  min-height: 44px;
  padding: 10px 20px;
}

.item__question {
  flex-basis: 100%;
}

@media (max-width: 759px) {
  .item {
    grid-template-columns: minmax(0, 1fr);
  }

  .item__side {
    justify-items: start;
    text-align: left;
  }

  .item__actions {
    justify-content: flex-start;
  }
}
</style>
