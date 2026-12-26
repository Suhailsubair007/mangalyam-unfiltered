/** Adds a booking by hand. It is confirmed straight away, so its dates show as booked. */
export default defineEventHandler(async (event): Promise<{ booking: AdminBooking }> => {
  const supabase = await useAdminSupabase(event)

  const booking = parseBooking(await readBody(event))
  const errors = validateBooking(booking, { addedByAdmin: true })
  if (Object.keys(errors).length) {
    throw createError({ statusCode: 422, statusMessage: 'Invalid booking', data: { errors } })
  }

  const { data, error } = await supabase
    .from('bookings')
    .insert({
      source: 'admin',
      status: 'confirmed',
      event_dates: [...new Set(booking.dates)].sort(),
      name: booking.name.trim(),
      email: booking.email.trim() || null,
      phone: booking.phone.trim() || null,
      location: booking.location.trim() || null,
      message: booking.message.trim() || null,
    })
    .select(ADMIN_BOOKING_COLUMNS)
    .single()
  if (error) throw bookingSaveError(error)

  setResponseStatus(event, 201)
  return { booking: data as AdminBooking }
})
