<script setup lang="ts">
import { parseDate, type DateValue } from '@internationalized/date'
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
} from 'reka-ui'
import { bookingCopy } from '~/data/booking'

const props = defineProps<{ bookedDates: string[]; loading: boolean }>()

/** Chosen dates as YYYY-MM-DD, earliest first. */
const selected = defineModel<string[]>({ required: true })

const YEARS_AHEAD = 3
const { calendar: copy } = bookingCopy

const firstDate = parseDate(todayInIndia())
const lastDate = firstDate.add({ years: YEARS_AHEAD })

const calendarDates = computed<DateValue[]>({
  get: () => selected.value.map((date) => parseDate(date)),
  set: (dates) => {
    const previous = selected.value
    const next = (dates ?? []).map(String).sort()
    const clicked =
      next.find((date) => !previous.includes(date)) ?? previous.find((date) => !next.includes(date))
    if (clicked) holdView(parseDate(clicked))
    selected.value = next
  },
})

// The date in view. After every change Reka UI moves to the last chosen date, which can be
// in another month, so hold the view on the clicked date until that update has passed.
const viewDate = shallowRef<DateValue>(calendarDates.value[0] ?? firstDate)
let heldDate: DateValue | undefined

function holdView(date: DateValue) {
  viewDate.value = heldDate = date
  nextTick(() => (heldDate = undefined))
}

function onViewChange(date: DateValue) {
  viewDate.value = heldDate ?? date
}

function isBooked(date: DateValue): boolean {
  return props.bookedDates.includes(date.toString())
}

/** Once the limit is reached, only chosen dates stay clickable, to remove them. */
function isOverLimit(date: DateValue): boolean {
  return selected.value.length >= BOOKING_LIMITS.dates && !selected.value.includes(date.toString())
}

function dayLabel(date: DateValue): string {
  const day = formatDate(date.toString())
  return isBooked(date) ? copy.bookedDay(day) : day
}
</script>

<template>
  <CalendarRoot
    v-slot="{ weekDays, grid }"
    v-model="calendarDates"
    class="calendar"
    locale="en-IN"
    weekday-format="short"
    fixed-weeks
    multiple
    :calendar-label="copy.label"
    :week-starts-on="0"
    :placeholder="viewDate"
    :min-value="firstDate"
    :max-value="lastDate"
    :is-date-unavailable="isBooked"
    :is-date-disabled="isOverLimit"
    :aria-busy="loading"
    @update:placeholder="onViewChange"
  >
    <CalendarHeader class="calendar__bar">
      <CalendarHeading class="calendar__title" />
      <div class="calendar__navs">
        <CalendarPrev class="calendar__nav" :aria-label="copy.previousMonth">←</CalendarPrev>
        <CalendarNext class="calendar__nav" :aria-label="copy.nextMonth">→</CalendarNext>
      </div>
    </CalendarHeader>

    <CalendarGrid v-for="month in grid" :key="month.value.toString()" class="calendar__grid">
      <CalendarGridHead>
        <CalendarGridRow>
          <CalendarHeadCell v-for="day in weekDays" :key="day" class="calendar__weekday">
            {{ day }}
          </CalendarHeadCell>
        </CalendarGridRow>
      </CalendarGridHead>
      <CalendarGridBody>
        <CalendarGridRow v-for="(week, index) in month.rows" :key="index">
          <CalendarCell
            v-for="date in week"
            :key="date.toString()"
            :date="date"
            class="calendar__cell"
          >
            <CalendarCellTrigger
              :day="date"
              :month="month.value"
              :aria-label="dayLabel(date)"
              class="calendar__day"
            />
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>

    <ul class="calendar__key" aria-hidden="true">
      <li><span class="calendar__swatch calendar__swatch--selected" />{{ copy.selected }}</li>
      <li><span class="calendar__swatch calendar__swatch--booked" />{{ copy.booked }}</li>
    </ul>
  </CalendarRoot>
</template>

<style scoped>
.calendar {
  margin-top: 12px;
}

.calendar__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.calendar__title {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--color-burgundy);
}

.calendar__navs {
  display: flex;
  gap: 8px;
}

.calendar__nav {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  background: none;
  color: var(--color-burgundy);
  cursor: pointer;
  transition: background-color var(--dur) var(--ease);
}

.calendar__nav:hover:not([data-disabled]) {
  background: var(--color-ivory-deep);
}

.calendar__nav[data-disabled] {
  opacity: 0.35;
  cursor: default;
}

.calendar__grid {
  width: 100%;
  margin-top: 10px;
  border-collapse: collapse;
  table-layout: fixed;
}

.calendar__weekday {
  padding: 6px 0;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.calendar__cell {
  padding: 1px;
  text-align: center;
}

.calendar__day {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  max-width: 100%;
  height: 44px;
  margin-inline: auto;
  border-radius: 50%;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  user-select: none;
  transition: background-color var(--dur) var(--ease);
}

.calendar__day:hover {
  background: var(--color-ivory-deep);
}

.calendar__day:focus-visible {
  border-radius: 50%;
}

.calendar__day[data-today]::after {
  content: '';
  position: absolute;
  bottom: 6px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--color-gold);
}

.calendar__day[data-disabled] {
  background: none;
  color: rgb(41 35 33 / 0.32);
  cursor: default;
}

.calendar__day[data-unavailable] {
  background: var(--color-booked);
  color: var(--color-booked-text);
  text-decoration: line-through;
  cursor: not-allowed;
}

.calendar__day[data-selected] {
  background: var(--color-burgundy);
  color: var(--color-ivory);
  font-weight: 600;
}

/* Six rows are always rendered so the window keeps its height; hide the spill-over days. */
.calendar__day[data-outside-view] {
  visibility: hidden;
}

.calendar__key {
  display: flex;
  gap: 22px;
  margin-top: 8px;
  font-size: 0.84rem;
  color: var(--color-text-muted);
}

.calendar__key li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.calendar__swatch {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

.calendar__swatch--selected {
  background: var(--color-burgundy);
}

.calendar__swatch--booked {
  background: linear-gradient(var(--color-booked-text), var(--color-booked-text)) center / 100% 1px
    no-repeat var(--color-booked);
}
</style>
