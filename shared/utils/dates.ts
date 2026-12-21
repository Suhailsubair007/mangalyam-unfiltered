/** Dates are passed around as YYYY-MM-DD text, which also sorts and compares correctly. */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Today's date in Kerala, wherever the visitor or server is. */
export function todayInIndia(): string {
  // The en-CA locale formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
}

/** False for malformed text and for dates that do not exist, such as 2027-02-30. */
export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
