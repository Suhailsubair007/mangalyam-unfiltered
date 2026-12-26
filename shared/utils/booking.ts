/** Booking rules shared by the form (instant feedback) and the server (enforcement). */

export const BOOKING_STATUSES = ['pending', 'confirmed', 'declined', 'cancelled'] as const

/** Same limits as the checks in supabase/schemas/bookings.sql. */
export const BOOKING_LIMITS = {
  name: 120,
  email: 254,
  location: 200,
  message: 2000,
  dates: 10,
} as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/

const messages = {
  nameRequired: 'Please tell us your name.',
  nameTooLong: 'Please enter a shorter name.',
  contactRequired: 'Please share an email address or a phone number so we can reply.',
  emailInvalid: 'Please enter a valid email address.',
  phoneInvalid: 'Please enter a valid phone number.',
  datesRequired: 'Please choose your wedding date.',
  datesInPast: 'Please choose dates in the future.',
  datesTooMany: `Please choose up to ${BOOKING_LIMITS.dates} dates.`,
  locationRequired: 'Please tell us where the wedding will be.',
  locationTooLong: 'Please enter a shorter location.',
  messageTooLong: `Please keep your message under ${BOOKING_LIMITS.message} characters.`,
} as const

function validateDates(dates: string[]): string | undefined {
  const today = todayInIndia()
  if (!dates.length || !dates.every(isIsoDate)) return messages.datesRequired
  if (dates.some((date) => date < today)) return messages.datesInPast
  if (dates.length > BOOKING_LIMITS.dates) return messages.datesTooMany
}

/**
 * Returns a message for each invalid field, or an empty object when everything is valid.
 * Bookings added by an admin only need a name and dates.
 */
export function validateBooking(input: BookingInput, { addedByAdmin = false } = {}): BookingErrors {
  const errors: BookingErrors = {}
  const name = input.name.trim()
  const email = input.email.trim()
  const phone = input.phone.trim()
  const location = input.location.trim()

  if (!name) errors.name = messages.nameRequired
  else if (name.length > BOOKING_LIMITS.name) errors.name = messages.nameTooLong

  if (!email && !phone && !addedByAdmin) errors.contact = messages.contactRequired
  if (email && (!EMAIL_PATTERN.test(email) || email.length > BOOKING_LIMITS.email)) {
    errors.email = messages.emailInvalid
  }
  if (phone && !PHONE_PATTERN.test(phone)) errors.phone = messages.phoneInvalid

  const datesError = validateDates(input.dates)
  if (datesError) errors.dates = datesError

  if (!location && !addedByAdmin) errors.location = messages.locationRequired
  if (location.length > BOOKING_LIMITS.location) errors.location = messages.locationTooLong

  if (input.message.trim().length > BOOKING_LIMITS.message) errors.message = messages.messageTooLong

  return errors
}
