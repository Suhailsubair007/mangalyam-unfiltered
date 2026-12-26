<script setup lang="ts">
import { adminCopy as copy, type AdminFilter } from '~/data/admin'

const props = defineProps<{ admin: ReturnType<typeof useAdminBookings> }>()
const { bookings, confirmedDates, hasFailed, isLoading, refresh, setStatus, add, signOut } =
  props.admin

const filterNames = Object.keys(copy.filters) as AdminFilter[]
const filter = ref<AdminFilter>('pending')
const search = ref('')
const isAdding = ref(false)
const signOutFailed = ref(false)

const counts = computed(() =>
  Object.fromEntries(
    filterNames.map((name) => [name, filterBookings(bookings.value, name).length]),
  ),
)

const shown = computed(() => {
  const inFilter = filterBookings(bookings.value, filter.value)
  const term = search.value.trim().toLowerCase()
  if (!term) return inFilter
  return inFilter.filter((booking) =>
    [
      booking.name,
      booking.phone,
      booking.email,
      booking.location,
      booking.message,
      formatDates(booking.event_dates),
      ...booking.event_dates,
    ].some((text) => text?.toLowerCase().includes(term)),
  )
})

/** Dates of an open request that another confirmed booking already has. */
function conflictsOf(booking: AdminBooking): string[] {
  if (booking.status === 'confirmed') return []
  return booking.event_dates.filter((date) => confirmedDates.value.includes(date))
}

async function onSignOut() {
  signOutFailed.value = false
  try {
    await signOut()
  } catch {
    signOutFailed.value = true
  }
}

// Pick up new requests when returning to this tab.
function refreshWhenVisible() {
  if (document.visibilityState === 'visible') refresh()
}
onMounted(() => document.addEventListener('visibilitychange', refreshWhenVisible))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', refreshWhenVisible))
</script>

<template>
  <div>
    <header class="admin-header">
      <div class="container admin-header__inner">
        <a href="/" class="admin-header__brand"><BrandMark :size="48" /></a>
        <button type="button" class="admin-header__sign-out" @click="onSignOut">
          {{ copy.signOut }}
        </button>
      </div>
    </header>

    <main class="container dashboard">
      <div class="dashboard__top">
        <h1 class="heading">{{ copy.heading }}</h1>
        <div class="dashboard__actions">
          <button
            type="button"
            class="btn btn--outline"
            :aria-disabled="isLoading"
            @click="refresh"
          >
            {{ copy.refresh }}
          </button>
          <button type="button" class="btn btn--primary" @click="isAdding = true">
            {{ copy.add }}
          </button>
        </div>
      </div>

      <p v-if="signOutFailed" class="form-error" role="alert">{{ copy.signOutFailed }}</p>
      <p v-if="hasFailed" class="form-error" role="alert">{{ copy.loadFailed }}</p>

      <div class="dashboard__tools">
        <div class="filters" role="group" :aria-label="copy.filterLabel">
          <button
            v-for="name in filterNames"
            :key="name"
            type="button"
            class="filters__item"
            :aria-pressed="filter === name"
            @click="filter = name"
          >
            {{ copy.filters[name] }} <span class="filters__count">{{ counts[name] }}</span>
          </button>
        </div>
        <input
          v-model="search"
          type="search"
          class="dashboard__search"
          :aria-label="copy.search"
          :placeholder="copy.searchPlaceholder"
        />
      </div>

      <ul v-if="shown.length" class="dashboard__list">
        <AdminBookingItem
          v-for="booking in shown"
          :key="booking.id"
          :booking="booking"
          :conflicts="conflictsOf(booking)"
          :set-status="setStatus"
        />
      </ul>
      <p v-else class="dashboard__empty" role="status">
        {{ search.trim() ? copy.noMatches : copy.empty[filter] }}
      </p>
    </main>

    <AdminBookingForm v-model:open="isAdding" :booked-dates="confirmedDates" :add="add" />
  </div>
</template>

<style scoped>
.admin-header {
  border-bottom: 1px solid var(--color-border);
}

.admin-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: var(--header-h);
}

.admin-header__brand {
  text-decoration: none;
}

.admin-header__sign-out {
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-burgundy);
  font-weight: 500;
  white-space: nowrap;
  text-decoration: underline;
  text-underline-offset: 5px;
  cursor: pointer;
}

.dashboard {
  padding-block: 36px 80px;
}

.dashboard__top,
.dashboard__tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.dashboard__actions {
  display: flex;
  gap: 12px;
}

.dashboard__tools {
  margin-top: 24px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filters__item {
  min-height: 44px;
  padding: 8px 16px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: none;
  font-size: 0.94rem;
  cursor: pointer;
}

.filters__item:hover {
  background: var(--color-ivory-deep);
}

.filters__item:focus-visible {
  border-radius: 999px;
}

.filters__item[aria-pressed='true'] {
  border-color: var(--color-burgundy);
  background: var(--color-burgundy);
  color: var(--color-ivory);
}

.filters__count {
  margin-left: 4px;
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
}

.dashboard__search {
  flex: 0 1 280px;
  min-height: 44px;
  padding: 9px 14px;
  border: 1px solid var(--color-field-border);
  border-radius: var(--radius);
  background: var(--color-field);
}

.dashboard__search::placeholder {
  color: var(--color-field-placeholder);
}

.dashboard__list {
  margin-top: 24px;
  border-top: 1px solid var(--color-border);
}

.dashboard__empty {
  margin-top: 24px;
  padding: 64px 20px;
  border-top: 1px solid var(--color-border);
  text-align: center;
  color: var(--color-text-muted);
}

@media (max-width: 599px) {
  .dashboard__actions,
  .dashboard__search {
    flex: 1 1 100%;
  }

  .dashboard__actions .btn {
    flex: 1;
    padding-inline: 12px;
  }
}
</style>
