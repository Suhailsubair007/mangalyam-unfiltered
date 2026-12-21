/** Saves a booking request as 'pending'. */
export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, unknown> | null>(event)
  const text = (key: string) => (typeof body?.[key] === 'string' ? (body[key] as string) : '')

  // Hidden field that people never see. Bots fill it in, so pretend it worked.
  if (text('website')) return { ok: true }

  const input: BookingInput = {
    name: text('name'),
    email: text('email'),
    phone: text('phone'),
    dates: Array.isArray(body?.dates) ? body.dates.map(String) : [],
    location: text('location'),
    message: text('message'),
  }

  const errors = validateBooking(input)
  if (Object.keys(errors).length) {
    throw createError({ statusCode: 422, statusMessage: 'Invalid booking', data: { errors } })
  }

  const { error } = await useSupabase(event).rpc('request_booking', {
    p_event_dates: input.dates,
    p_name: input.name,
    p_email: input.email,
    p_phone: input.phone,
    p_location: input.location,
    p_message: input.message,
  })

  if (error?.message === 'DATE_TAKEN') {
    throw createError({ statusCode: 409, statusMessage: 'Date already booked' })
  }
  if (error) {
    console.error('request_booking failed:', error.code, error.message)
    throw createError({ statusCode: 502, statusMessage: 'Could not save the booking' })
  }

  setResponseStatus(event, 201)
  return { ok: true }
})
