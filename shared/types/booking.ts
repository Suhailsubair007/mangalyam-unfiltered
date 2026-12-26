import type { BOOKING_STATUSES } from '../utils/booking'

export interface BookingInput {
  name: string
  email: string
  phone: string
  /** YYYY-MM-DD */
  dates: string[]
  location: string
  message: string
}

export type BookingErrors = Partial<Record<keyof BookingInput | 'contact', string>>

export type BookingStatus = (typeof BOOKING_STATUSES)[number]

/** A saved booking as shown on the admin page. */
export interface AdminBooking {
  id: string
  created_at: string
  status: BookingStatus
  /** 'admin' bookings were added by hand and may have no contact details or location. */
  source: 'website' | 'admin'
  /** YYYY-MM-DD, earliest first */
  event_dates: string[]
  name: string
  email: string | null
  phone: string | null
  location: string | null
  message: string | null
}
