import type { AdminBooking, BookingStatus } from '#shared/types/booking'
import type { AdminFilter } from '~/data/admin'

const SIGNED_OUT_STATUS = 401

const statusCodeOf = (error: unknown) => (error as { statusCode?: number }).statusCode

/** The admin login and every booking. The server checks the login on each request. */
export function useAdminBookings() {
  const session = ref<'checking' | 'signedOut' | 'signedIn'>('checking')
  /** Email of the signed-in admin. */
  const email = ref('')
  const bookings = ref<AdminBooking[]>([])
  const isLoading = ref(false)
  const hasFailed = ref(false)

  /** Forgets customer details as soon as the login ends. */
  function handleSignedOut() {
    session.value = 'signedOut'
    email.value = ''
    bookings.value = []
  }

  /** Runs a request, and returns to the login form if the login has expired. */
  async function request<T>(send: () => Promise<T>): Promise<T> {
    try {
      return await send()
    } catch (error) {
      if (statusCodeOf(error) === SIGNED_OUT_STATUS) handleSignedOut()
      throw error
    }
  }

  async function refresh() {
    if (isLoading.value) return
    isLoading.value = true
    try {
      const response = await request(() => $fetch('/api/admin/bookings'))
      email.value = response.admin
      bookings.value = response.bookings
      session.value = 'signedIn'
      hasFailed.value = false
    } catch (error) {
      hasFailed.value = statusCodeOf(error) !== SIGNED_OUT_STATUS
    } finally {
      isLoading.value = false
    }
  }

  async function setStatus(id: string, status: BookingStatus) {
    const { booking } = await request(() =>
      $fetch<{ booking: AdminBooking }>(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        body: { status },
      }),
    )
    bookings.value = bookings.value.map((item) => (item.id === id ? booking : item))
  }

  async function add(input: BookingInput) {
    const { booking } = await request(() =>
      $fetch<{ booking: AdminBooking }>('/api/admin/bookings', { method: 'POST', body: input }),
    )
    bookings.value = [booking, ...bookings.value]
  }

  async function signOut() {
    await $fetch('/api/admin/logout', { method: 'POST' })
    handleSignedOut()
  }

  /** Dates of confirmed bookings, which cannot be booked again. */
  const confirmedDates = computed(() =>
    bookings.value.filter(({ status }) => status === 'confirmed').flatMap((b) => b.event_dates),
  )

  return {
    session,
    email,
    request,
    bookings,
    isLoading,
    hasFailed,
    confirmedDates,
    refresh,
    setStatus,
    add,
    signOut,
  }
}

const lastDate = (booking: AdminBooking) => booking.event_dates.at(-1) ?? ''
const isPast = (booking: AdminBooking) => lastDate(booking) < todayInIndia()

const filters: Record<AdminFilter, (booking: AdminBooking) => boolean> = {
  pending: (booking) => booking.status === 'pending' && !isPast(booking),
  upcoming: (booking) => booking.status === 'confirmed' && !isPast(booking),
  closed: ({ status }) => status === 'declined' || status === 'cancelled',
  past: (booking) => isPast(booking) && ['pending', 'confirmed'].includes(booking.status),
  all: () => true,
}

/** Bookings for one filter: upcoming dates first, soonest at the top, then past ones. */
export function filterBookings(bookings: AdminBooking[], filter: AdminFilter): AdminBooking[] {
  const first = (booking: AdminBooking) => booking.event_dates[0] ?? ''
  const matches = bookings.filter(filters[filter])
  const upcoming = matches.filter((booking) => !isPast(booking))
  const past = matches.filter(isPast)
  return [
    ...upcoming.sort((a, b) => first(a).localeCompare(first(b))),
    ...past.sort((a, b) => first(b).localeCompare(first(a))),
  ]
}
