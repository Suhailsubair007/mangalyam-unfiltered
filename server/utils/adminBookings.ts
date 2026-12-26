import type { PostgrestError } from '@supabase/supabase-js'

export const ADMIN_BOOKING_COLUMNS =
  'id, created_at, status, source, event_dates, name, email, phone, location, message'

/** Postgres error raised by the bookings_no_double_booking constraint. */
const DATE_CONFLICT = '23P01'

/** Turns a failed save into a response the admin page can explain. */
export function bookingSaveError(error: PostgrestError) {
  if (error.code === DATE_CONFLICT) {
    return createError({ statusCode: 409, statusMessage: 'Date already booked' })
  }
  console.error('admin booking save failed:', error.code, error.message)
  return createError({ statusCode: 502, statusMessage: 'Could not save the booking' })
}
