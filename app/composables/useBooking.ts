import type { InjectionKey } from 'vue'
import { bookingCopy } from '~/data/booking'

type BookingStep = 'dates' | 'details' | 'done'
type Booking = ReturnType<typeof createBooking>

const DATE_TAKEN_STATUS = 409
const bookingKey: InjectionKey<Booking> = Symbol('booking')

const emptyForm = () => ({
  name: '',
  email: '',
  phone: '',
  dates: [] as string[],
  location: '',
  message: '',
  /** Hidden spam trap, see server/api/bookings.post.ts. */
  website: '',
})

/** State and actions for one booking: choose dates, add details, send. */
function createBooking() {
  const availability = useBookedDates()

  const step = ref<BookingStep>('dates')
  const form = reactive(emptyForm())
  const status = ref<'idle' | 'sending' | 'failed'>('idle')
  const datesError = ref('')
  const requestedDates = ref<string[]>([])

  // Errors appear on the first attempt to submit, then update as the visitor types.
  const hasSubmitted = ref(false)
  const errors = computed<BookingErrors>(() => (hasSubmitted.value ? validateBooking(form) : {}))

  function goTo(nextStep: BookingStep) {
    step.value = nextStep
    status.value = 'idle'
    datesError.value = ''
  }

  function returnToDates(message: string) {
    goTo('dates')
    datesError.value = message
  }

  /** Reloads availability and drops chosen dates that someone else has booked meanwhile. */
  async function refreshAvailability() {
    await availability.refresh()
    if (step.value === 'done') return

    const isTaken = (date: string) => availability.bookedDates.value.includes(date)
    const taken = form.dates.filter(isTaken)
    if (!taken.length) return

    form.dates = form.dates.filter((date) => !isTaken(date))
    returnToDates(bookingCopy.dates.taken(formatDates(taken), taken.length, form.dates.length > 0))
  }

  /** Called each time the window opens. Anything already entered is kept. */
  function start() {
    if (step.value === 'done') goTo('dates')
    return refreshAvailability()
  }

  function confirmDates() {
    const error = validateBooking(form).dates
    if (error) datesError.value = error
    else goTo('details')
  }

  async function submit() {
    if (status.value === 'sending') return
    status.value = 'idle'
    hasSubmitted.value = true
    if (errors.value.dates) return returnToDates(errors.value.dates)
    if (Object.keys(errors.value).length) return

    status.value = 'sending'
    try {
      await $fetch('/api/bookings', { method: 'POST', body: form })
      requestedDates.value = form.dates
      hasSubmitted.value = false
      Object.assign(form, emptyForm())
      goTo('done')
    } catch (error) {
      if ((error as { statusCode?: number }).statusCode !== DATE_TAKEN_STATUS) {
        status.value = 'failed'
        return
      }
      await refreshAvailability()
      // Still here if the reload failed, so we cannot tell which date was taken.
      if (step.value === 'details') returnToDates(bookingCopy.dates.someTaken)
    }
  }

  return {
    availability,
    step,
    form,
    status,
    errors,
    datesError,
    requestedDates,
    goTo,
    start,
    confirmDates,
    submit,
  }
}

/** Creates the booking and shares it with every component inside the window. */
export function provideBooking() {
  const booking = createBooking()
  provide(bookingKey, booking)
  return booking
}

/** The booking created by the surrounding BookingModal. */
export function useBooking() {
  const booking = inject(bookingKey)
  if (!booking) throw new Error('useBooking() must be used inside BookingModal')
  return booking
}
