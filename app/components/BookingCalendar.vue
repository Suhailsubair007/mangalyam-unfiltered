<script setup lang="ts">
const props = defineProps<{
  bookedDates: readonly string[]
  loading: boolean
  invalid: boolean
  describedby?: string
}>()

const selected = defineModel<string>({ required: true })

const MONTHS_AHEAD = 36
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// The page is prerendered, so "today" is only known once it runs in the browser.
const today = ref('')
const monthIndex = ref(0)
const firstMonth = ref(0)

const toIndex = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1

onMounted(() => {
  today.value = todayInIndia()
  firstMonth.value = toIndex(today.value)
  monthIndex.value = toIndex(selected.value || today.value)
})

const booked = computed(() => new Set(props.bookedDates))
const year = computed(() => Math.floor(monthIndex.value / 12))
const month = computed(() => monthIndex.value % 12)
const title = computed(() =>
  today.value
    ? new Date(year.value, month.value, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : 'Loading calendar…',
)

const leadingBlanks = computed(() => new Date(year.value, month.value, 1).getDay())
const days = computed(() => {
  if (!today.value) return []
  const count = new Date(year.value, month.value + 1, 0).getDate()
  return Array.from({ length: count }, (_, i) => {
    const day = i + 1
    const iso = `${year.value}-${String(month.value + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const isBooked = booked.value.has(iso)
    const label = new Date(year.value, month.value, day).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    return { day, iso, isBooked, isPast: iso < today.value, label: isBooked ? `${label}, booked` : label }
  })
})
</script>

<template>
  <div class="cal" role="group" aria-label="Wedding date" :aria-describedby="describedby" :aria-busy="loading">
    <div class="cal__bar">
      <button
        type="button"
        class="cal__nav"
        aria-label="Previous month"
        :disabled="monthIndex <= firstMonth"
        @click="monthIndex--"
      >
        ←
      </button>
      <p class="cal__title" aria-live="polite">{{ title }}</p>
      <button
        type="button"
        class="cal__nav"
        aria-label="Next month"
        :disabled="!today || monthIndex >= firstMonth + MONTHS_AHEAD"
        @click="monthIndex++"
      >
        →
      </button>
    </div>

    <div class="cal__grid cal__weekdays" aria-hidden="true">
      <span v-for="name in WEEKDAYS" :key="name">{{ name }}</span>
    </div>

    <div class="cal__grid cal__days">
      <button
        v-for="(d, i) in days"
        :key="d.iso"
        type="button"
        class="cal__day"
        :class="{ 'cal__day--booked': d.isBooked }"
        :style="i === 0 ? { gridColumnStart: leadingBlanks + 1 } : undefined"
        :disabled="d.isPast || d.isBooked"
        :aria-label="d.label"
        :aria-pressed="selected === d.iso"
        :aria-current="d.iso === today ? 'date' : undefined"
        :data-invalid="invalid || undefined"
        @click="selected = d.iso"
      >
        {{ d.day }}
      </button>
    </div>

    <p class="cal__key"><span class="cal__key-mark" aria-hidden="true">12</span> Already booked</p>
  </div>
</template>

<style scoped>
.cal {
  padding: 14px;
  border: 1px solid rgb(249 245 238 / 0.28);
  border-radius: var(--radius);
  background: rgb(249 245 238 / 0.06);
}

.cal__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.cal__title {
  font-family: var(--font-serif);
  font-size: 1.35rem;
  font-weight: 600;
}

.cal__nav,
.cal__day {
  min-height: 44px;
  border: 1px solid transparent;
  border-radius: var(--radius);
  background: none;
  color: var(--color-ivory);
  cursor: pointer;
  transition: background-color var(--dur) var(--ease);
}

.cal__nav {
  width: 44px;
}

.cal__nav:disabled {
  opacity: 0.3;
  cursor: default;
}

.cal__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}

.cal__weekdays {
  margin: 8px 0 4px;
  font-size: 0.75rem;
  text-align: center;
  color: rgb(249 245 238 / 0.7);
}

/* Room for six weeks, so the form does not jump between months. */
.cal__days {
  grid-auto-rows: 44px;
  min-height: 284px;
}

.cal__day {
  padding: 0;
  font-variant-numeric: tabular-nums;
}

.cal__nav:hover:not(:disabled),
.cal__day:hover:not(:disabled) {
  background: rgb(249 245 238 / 0.14);
}

.cal__day[aria-current='date'] {
  border-color: rgb(249 245 238 / 0.4);
}

.cal__day:disabled {
  color: rgb(249 245 238 / 0.35);
  cursor: not-allowed;
}

.cal__day--booked:disabled,
.cal__key-mark {
  background: rgb(0 0 0 / 0.28);
  color: rgb(249 245 238 / 0.7);
  text-decoration: line-through;
}

.cal__day[aria-pressed='true'] {
  background: var(--color-gold);
  color: var(--color-burgundy-dark);
  font-weight: 600;
}

.cal :focus-visible {
  box-shadow: 0 0 0 2px var(--color-burgundy), 0 0 0 4px var(--color-gold);
}

.cal__key {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  font-size: 0.86rem;
  color: rgb(249 245 238 / 0.8);
}

.cal__key-mark {
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}
</style>
