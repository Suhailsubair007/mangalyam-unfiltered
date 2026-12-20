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

const props = defineProps<{ bookedDates: readonly string[]; loading: boolean }>()

/** Chosen date as YYYY-MM-DD, or an empty string. */
const selected = defineModel<string>({ required: true })

const today = parseDate(todayInIndia())
const lastDate = today.add({ years: 3 })

const value = computed<DateValue | undefined>({
  get: () => (selected.value ? parseDate(selected.value) : undefined),
  set: (date) => (selected.value = date ? date.toString() : ''),
})

const booked = computed(() => new Set(props.bookedDates))
const isBooked = (date: DateValue) => booked.value.has(date.toString())

function dayLabel(date: DateValue): string {
  const label = new Date(date.year, date.month - 1, date.day).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return isBooked(date) ? `${label}, booked` : label
}
</script>

<template>
  <CalendarRoot
    v-slot="{ weekDays, grid }"
    v-model="value"
    class="cal"
    locale="en-IN"
    weekday-format="short"
    calendar-label="Wedding date"
    :week-starts-on="0"
    :default-placeholder="value ?? today"
    :min-value="today"
    :max-value="lastDate"
    :is-date-unavailable="isBooked"
    :aria-busy="loading"
    fixed-weeks
    prevent-deselect
  >
    <CalendarHeader class="cal__bar">
      <CalendarHeading class="cal__title" />
      <div class="cal__navs">
        <CalendarPrev class="cal__nav" aria-label="Previous month">←</CalendarPrev>
        <CalendarNext class="cal__nav" aria-label="Next month">→</CalendarNext>
      </div>
    </CalendarHeader>

    <CalendarGrid v-for="month in grid" :key="month.value.toString()" class="cal__grid">
      <CalendarGridHead>
        <CalendarGridRow>
          <CalendarHeadCell v-for="day in weekDays" :key="day" class="cal__weekday">{{ day }}</CalendarHeadCell>
        </CalendarGridRow>
      </CalendarGridHead>
      <CalendarGridBody>
        <CalendarGridRow v-for="(week, i) in month.rows" :key="i">
          <CalendarCell v-for="date in week" :key="date.toString()" :date="date" class="cal__cell">
            <CalendarCellTrigger :day="date" :month="month.value" :aria-label="dayLabel(date)" class="cal__day" />
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>

    <ul class="cal__key" aria-hidden="true">
      <li><span class="cal__swatch cal__swatch--selected" />Your date</li>
      <li><span class="cal__swatch cal__swatch--booked" />Already booked</li>
    </ul>
  </CalendarRoot>
</template>

<!-- Not scoped: these classes land on elements rendered inside Reka UI components. -->
<style>
.cal__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.cal__title {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--color-burgundy);
}

.cal__navs {
  display: flex;
  gap: 8px;
}

.cal__nav {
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

.cal__nav:hover:not([data-disabled]) {
  background: var(--color-ivory-deep);
}

.cal__nav[data-disabled] {
  opacity: 0.35;
  cursor: default;
}

.cal__grid {
  width: 100%;
  margin-top: 10px;
  border-collapse: collapse;
  table-layout: fixed;
}

.cal__weekday {
  padding: 6px 0;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.cal__cell {
  padding: 1px;
  text-align: center;
}

.cal__day {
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

.cal__day:hover {
  background: var(--color-ivory-deep);
}

.cal__day:focus-visible {
  border-radius: 50%;
}

.cal__day[data-today]::after {
  content: '';
  position: absolute;
  bottom: 6px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--color-gold);
}

.cal__day[data-disabled] {
  background: none;
  color: rgb(41 35 33 / 0.32);
  cursor: default;
}

.cal__day[data-unavailable] {
  background: #eadbd3;
  color: #7a5a55;
  text-decoration: line-through;
  cursor: not-allowed;
}

.cal__day[data-selected] {
  background: var(--color-burgundy);
  color: var(--color-ivory);
  font-weight: 600;
}

/* Six rows are always rendered so the window keeps its height; hide the spill-over days. */
.cal__day[data-outside-view] {
  visibility: hidden;
}

.cal__key {
  display: flex;
  gap: 22px;
  margin-top: 8px;
  font-size: 0.84rem;
  color: var(--color-text-muted);
}

.cal__key li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cal__swatch {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

.cal__swatch--selected {
  background: var(--color-burgundy);
}

.cal__swatch--booked {
  background: linear-gradient(#7a5a55, #7a5a55) center / 100% 1px no-repeat #eadbd3;
}
</style>
