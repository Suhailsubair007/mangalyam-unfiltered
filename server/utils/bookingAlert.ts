import type { H3Event } from 'h3'

const RESEND_URL = 'https://api.resend.com/emails'
/** Resend's shared sender, which works without a verified domain. */
const SENDER = 'Mangalyam Unfiltered <onboarding@resend.dev>'
const TIMEOUT = 10_000

/**
 * Emails the owner about a new request. Never throws: the booking is already saved, so a
 * failed email is only logged. Plain text, so nothing a visitor types can act as HTML.
 */
export async function sendBookingAlert(event: H3Event, booking: BookingInput): Promise<void> {
  const { resendApiKey, bookingAlertEmail } = useRuntimeConfig(event)
  if (!resendApiKey || !bookingAlertEmail) return

  const adminUrl = new URL('/admin', getRequestURL(event))
  if (!import.meta.dev) adminUrl.protocol = 'https:'

  const name = booking.name.trim().replace(/\s+/g, ' ')
  const email = booking.email.trim()
  const dates = formatDates([...new Set(booking.dates)].sort())
  const details = [
    ['Name', name],
    ['Dates', dates],
    ['Location', booking.location.trim()],
    ['Phone', booking.phone.trim()],
    ['Email', email],
    ['Message', booking.message.trim()],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)

  try {
    const response = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: SENDER,
        to: bookingAlertEmail,
        // Replying to the alert writes to the customer.
        ...(email && { reply_to: email }),
        subject: `New booking request: ${name}, ${dates}`,
        text: [
          'You have a new booking request.',
          '',
          ...details,
          '',
          `Approve or decline it: ${adminUrl.href}`,
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(TIMEOUT),
    })
    if (!response.ok) {
      console.error('booking alert failed:', response.status, (await response.text()).slice(0, 300))
    }
  } catch (error) {
    console.error('booking alert failed:', error instanceof Error ? error.message : error)
  }
}
