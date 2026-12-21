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
