/** Every booking with its customer details, newest request first. */
export default defineEventHandler(async (event): Promise<{ bookings: AdminBooking[] }> => {
  const supabase = await useAdminSupabase(event)

  const { data, error } = await supabase
    .from('bookings')
    .select(ADMIN_BOOKING_COLUMNS)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('admin bookings failed:', error.code, error.message)
    throw createError({ statusCode: 502, statusMessage: 'Could not load bookings' })
  }
  return { bookings: data as AdminBooking[] }
})
