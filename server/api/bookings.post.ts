/** Raised by the request_booking database function. */
const DATE_TAKEN = 'DATE_TAKEN'

/** Saves a booking request as 'pending'. */
export default defineEventHandler(async (event) => {
  const booking = parseBooking(await readBody(event))

  // Hidden field that people never see. Bots fill it in, so pretend it worked.
  if (booking.website) return { ok: true }

  const errors = validateBooking(booking)
  if (Object.keys(errors).length) {
    throw createError({ statusCode: 422, statusMessage: 'Invalid booking', data: { errors } })
  }

  const { error } = await useSupabase(event).rpc('request_booking', {
    p_event_dates: booking.dates,
    p_name: booking.name,
    p_email: booking.email,
    p_phone: booking.phone,
    p_location: booking.location,
    p_message: booking.message,
  })

  if (error?.message === DATE_TAKEN) {
    throw createError({ statusCode: 409, statusMessage: 'Date already booked' })
  }
  if (error) {
    console.error('request_booking failed:', error.code, error.message)
    throw createError({ statusCode: 502, statusMessage: 'Could not save the booking' })
  }

  // Runs after the reply, so the visitor never waits for the email.
  event.waitUntil(sendBookingAlert(event, booking))

  setResponseStatus(event, 201)
  return { ok: true }
})
