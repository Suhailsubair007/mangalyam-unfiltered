<script setup lang="ts">
import { adminCopy as copy, type AdminFilter } from '~/data/admin'

const NOTICE_TIME = 3500

const props = defineProps<{ admin: ReturnType<typeof useAdminBookings> }>()
const { bookings, confirmedDates, hasFailed, isLoading, refresh, setStatus, add, signOut } =
  props.admin

const filterNames = Object.keys(copy.filters) as AdminFilter[]
const filter = ref<AdminFilter>('pending')
const search = ref('')
const isAdding = ref(false)
const signOutFailed = ref(false)

/** On small screens the tabs scroll sideways, so bring the chosen one fully into view. */
function selectFilter(name: AdminFilter, event: MouseEvent) {
  filter.value = name
  const tab = event.currentTarget as HTMLElement
  tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
}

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

// A short message after each change, because the booking often moves to another tab.
const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined

function showNotice(message: string) {
  clearTimeout(noticeTimer)
  notice.value = message
  noticeTimer = setTimeout(() => (notice.value = ''), NOTICE_TIME)
}

async function onSetStatus(id: string, status: BookingStatus) {
  await setStatus(id, status)
  showNotice(copy.notices[status])
}

async function onAdd(input: BookingInput) {
  await add(input)
  showNotice(copy.notices.added)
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
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', refreshWhenVisible)
  clearTimeout(noticeTimer)
})
</script>

<template>
  <div>
    <header class="admin__header">
      <div class="admin__inner admin__bar">
        <a href="/" class="admin__brand"><BrandMark :size="40" /></a>
        <button type="button" class="admin__sign-out" @click="onSignOut">{{ copy.signOut }}</button>
      </div>
    </header>

    <main class="admin__inner admin__main">
      <div class="admin__top">
        <h1 class="admin__heading">{{ copy.heading }}</h1>
        <div class="admin__actions">
          <button
            type="button"
            class="btn btn--outline admin__btn"
            :aria-disabled="isLoading"
            @click="refresh"
          >
            <AdminSpinner v-if="isLoading" />
            {{ copy.refresh }}
          </button>
          <button type="button" class="btn btn--primary admin__btn" @click="isAdding = true">
            <span aria-hidden="true">+</span> {{ copy.add }}
          </button>
        </div>
      </div>

      <p v-if="signOutFailed" class="form-error" role="alert">{{ copy.signOutFailed }}</p>
      <p v-if="hasFailed" class="form-error" role="alert">{{ copy.loadFailed }}</p>

      <div class="admin__tools">
        <div class="tabs" role="group" :aria-label="copy.filterLabel">
          <button
            v-for="name in filterNames"
            :key="name"
            type="button"
            class="tabs__item"
            :aria-pressed="filter === name"
            @click="selectFilter(name, $event)"
          >
            {{ copy.filters[name] }}
            <span class="tabs__count">{{ counts[name] }}</span>
          </button>
        </div>
        <input
          v-model="search"
          type="search"
          class="admin__search"
          :aria-label="copy.search"
          :placeholder="copy.searchPlaceholder"
        />
      </div>

      <!-- Keyed by filter: switching tabs fades in a new list, while changes within a tab
           animate each booking on its own. -->
      <div :key="filter" class="admin__results">
        <TransitionGroup name="row" tag="ul" class="admin__list">
          <AdminBookingItem
            v-for="booking in shown"
            :key="booking.id"
            :booking="booking"
            :conflicts="conflictsOf(booking)"
            :set-status="onSetStatus"
          />
        </TransitionGroup>
        <p v-if="!shown.length" class="admin__empty" role="status">
          {{ search.trim() ? copy.noMatches : copy.empty[filter] }}
        </p>
      </div>
    </main>

    <div class="admin__notice-area" role="status">
      <Transition name="notice">
        <p v-if="notice" class="admin__notice">{{ notice }}</p>
      </Transition>
    </div>

    <AdminBookingForm v-model:open="isAdding" :booked-dates="confirmedDates" :add="onAdd" />
  </div>
</template>

<style scoped>
.admin__inner {
  width: 100%;
  max-width: 1120px;
  margin-inline: auto;
  padding-inline: clamp(16px, 4vw, 32px);
}

/* ---------- Header ---------- */

.admin__header {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-field);
}

.admin__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 64px;
}

.admin__brand {
  text-decoration: none;
}

.admin__sign-out {
  min-height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--radius);
  background: none;
  font-size: 0.94rem;
  font-weight: 500;
  color: var(--color-burgundy);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 160ms var(--ease);
}

.admin__sign-out:hover {
  background: var(--color-ivory-deep);
}

/* ---------- Page ---------- */

.admin__main {
  padding-block: 32px 96px;
}

.admin__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.admin__heading {
  font-family: var(--font-serif);
  font-size: 2.3rem;
  font-weight: 600;
  line-height: 1.1;
  color: var(--color-burgundy);
}

.admin__actions {
  display: flex;
  gap: 10px;
}

.admin__btn {
  gap: 8px;
  min-height: 44px;
  padding: 10px 18px;
  font-size: 0.95rem;
}

/* ---------- Tabs and search ---------- */

.admin__tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  margin-top: 20px;
  border-bottom: 1px solid var(--color-border);
}

.tabs {
  display: flex;
  gap: 24px;
  overflow-x: auto;
  scrollbar-width: none;
}

.tabs__item {
  position: relative;
  flex: none;
  min-height: 48px;
  padding: 0 2px;
  border: 0;
  background: none;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: color 160ms var(--ease);
}

.tabs__item::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 2px;
  background: var(--color-burgundy);
  transform: scaleX(0);
  transition: transform 220ms var(--ease);
}

.tabs__item:hover,
.tabs__item[aria-pressed='true'] {
  color: var(--color-burgundy);
}

.tabs__item[aria-pressed='true']::after {
  transform: scaleX(1);
}

.tabs__item:focus-visible {
  box-shadow: inset 0 0 0 2px var(--color-burgundy);
}

.tabs__count {
  display: inline-block;
  min-width: 24px;
  margin-left: 4px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--color-border);
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
}

.admin__search {
  flex: 0 1 260px;
  min-height: 44px;
  margin-bottom: 8px;
  padding: 9px 14px;
  border: 1px solid var(--color-field-border);
  border-radius: var(--radius);
  background: var(--color-field);
  font-size: 0.95rem;
  transition: border-color 160ms var(--ease);
}

.admin__search::placeholder {
  color: var(--color-field-placeholder);
}

.admin__search:focus-visible {
  border-color: var(--color-burgundy);
  border-radius: var(--radius);
  box-shadow: 0 0 0 1px var(--color-burgundy);
}

/* ---------- List ---------- */

.admin__results {
  position: relative;
  margin-top: 20px;
  animation: results-in 260ms var(--ease);
}

/* Plain block layout, not grid, so a booking that is leaving fades out where it was. */
.admin__list {
  position: relative;
}

.admin__list > :deep(* + *) {
  margin-top: 12px;
}

.admin__empty {
  padding: 72px 20px;
  border: 1px dashed var(--color-field-border);
  border-radius: var(--radius-lg);
  text-align: center;
  color: var(--color-text-muted);
  animation: results-in 260ms var(--ease);
}

@keyframes results-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

.row-enter-active,
.row-move {
  transition:
    opacity 220ms var(--ease),
    transform 280ms var(--ease);
}

.row-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

/* Taken out of the flow so the bookings below slide up smoothly. */
.row-leave-active {
  position: absolute;
  width: 100%;
  pointer-events: none;
  transition: opacity 140ms var(--ease);
}

.row-leave-to {
  opacity: 0;
}

/* ---------- Notice ---------- */

.admin__notice-area {
  position: fixed;
  inset: auto 16px 24px;
  z-index: 20;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.admin__notice {
  padding: 12px 20px;
  border-radius: var(--radius-lg);
  background: var(--color-text);
  color: var(--color-ivory);
  font-size: 0.95rem;
  box-shadow: 0 16px 40px -16px rgb(41 10 14 / 0.5);
}

.notice-enter-active,
.notice-leave-active {
  transition:
    opacity 220ms var(--ease),
    transform 220ms var(--ease);
}

.notice-enter-from,
.notice-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

/* Search moves above the tabs, which scroll sideways to the screen edge when they don't fit. */
@media (max-width: 959px) {
  .admin__search {
    flex: 1 1 100%;
    margin-bottom: 0;
  }

  .tabs {
    flex: 1 1 100%;
    order: 1;
    margin-inline: calc(clamp(16px, 4vw, 32px) * -1);
    padding-inline: clamp(16px, 4vw, 32px);
  }
}

@media (max-width: 599px) {
  .admin__actions {
    flex: 1 1 100%;
  }

  .admin__btn {
    flex: 1;
  }
}
</style>
