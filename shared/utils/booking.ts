/** Booking rules shared by the form (instant feedback) and the server (enforcement). */

export interface BookingInput {
  name: string
  email: string
  phone: string
  /** YYYY-MM-DD */
  dates: string[]
  location: string
  message: string
}

export type BookingErrorKey = keyof BookingInput | 'contact'
export type BookingErrors = Partial<Record<BookingErrorKey, string>>

/** Same limits as the checks in supabase/schemas/bookings.sql. */
export const BOOKING_LIMITS = { name: 120, email: 254, phone: 20, location: 200, message: 2000, dates: 10 } as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/

/** Today's date in Kerala as YYYY-MM-DD, wherever the visitor or server is. */
export function todayInIndia(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
}

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function validateBooking(input: BookingInput): BookingErrors {
  const errors: BookingErrors = {}
  const name = input.name.trim()
  const email = input.email.trim()
  const phone = input.phone.trim()
  const location = input.location.trim()

  if (!name) errors.name = 'Please tell us your name.'
  else if (name.length > BOOKING_LIMITS.name) errors.name = 'Please enter a shorter name.'

  if (!email && !phone) {
    errors.contact = 'Please share an email address or a phone number so we can reply.'
  }
  if (email && (!EMAIL_RE.test(email) || email.length > BOOKING_LIMITS.email)) {
    errors.email = 'Please enter a valid email address.'
  }
  if (phone && !PHONE_RE.test(phone)) errors.phone = 'Please enter a valid phone number.'

  const today = todayInIndia()
  if (!input.dates.length || !input.dates.every(isRealDate)) errors.dates = 'Please choose your wedding date.'
  else if (input.dates.some((date) => date < today)) errors.dates = 'Please choose dates in the future.'
  else if (input.dates.length > BOOKING_LIMITS.dates) {
    errors.dates = `Please choose up to ${BOOKING_LIMITS.dates} dates.`
  }

  if (!location) errors.location = 'Please tell us where the wedding will be.'
  else if (location.length > BOOKING_LIMITS.location) errors.location = 'Please enter a shorter location.'

  if (input.message.trim().length > BOOKING_LIMITS.message) {
    errors.message = `Please keep your message under ${BOOKING_LIMITS.message} characters.`
  }

  return errors
}
