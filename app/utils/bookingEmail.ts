import { bookingCopy } from '~/data/booking'
import { site } from '~/data/site'

/** A mailto link with the visitor's details filled in, for when a request cannot be sent. */
export function bookingEmailLink(booking: BookingInput): string {
  const { email: copy } = bookingCopy
  const dates = formatDates(booking.dates)

  const details = [
    [copy.name, booking.name],
    [copy.email, booking.email],
    [copy.phone, booking.phone],
    [copy.dates(booking.dates.length), dates],
    [copy.location, booking.location],
  ]
    .filter(([, value]) => value?.trim())
    .map(([label, value]) => `${label}: ${value?.trim()}`)

  const subject = `${copy.subject} — ${booking.name.trim()}, ${dates}`
  const body = [...details, '', booking.message].join('\n').trim()
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
