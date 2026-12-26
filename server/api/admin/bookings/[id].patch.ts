const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i

/** Approves, declines, cancels or reopens a booking. */
export default defineEventHandler(async (event): Promise<{ booking: AdminBooking }> => {
  const supabase = await useAdminSupabase(event)

  const id = getRouterParam(event, 'id') ?? ''
  const body = await readBody<{ status?: unknown } | undefined>(event)
  const status = BOOKING_STATUSES.find((value) => value === body?.status)
  if (!UUID.test(id) || !status) {
    throw createError({ statusCode: 422, statusMessage: 'Invalid status change' })
  }

  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', id)
    .select(ADMIN_BOOKING_COLUMNS)
    .maybeSingle()
  if (error) throw bookingSaveError(error)
  if (!data) throw createError({ statusCode: 404, statusMessage: 'Booking not found' })
  return { booking: data as AdminBooking }
})
