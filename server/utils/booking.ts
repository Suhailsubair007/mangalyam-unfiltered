/** Turns an untrusted request body into a booking. Anything unexpected becomes empty. */
export function parseBooking(body: unknown): BookingInput & { website: string } {
  const fields = (body ?? {}) as Record<string, unknown>
  const text = (key: string) => {
    const value = fields[key]
    return typeof value === 'string' ? value : ''
  }

  return {
    name: text('name'),
    email: text('email'),
    phone: text('phone'),
    dates: Array.isArray(fields.dates) ? fields.dates.map(String) : [],
    location: text('location'),
    message: text('message'),
    website: text('website'),
  }
}
