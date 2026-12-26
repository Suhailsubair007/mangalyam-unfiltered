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

const LOCALE = 'en-IN'

// Midday keeps the calendar day the same in every time zone.
const toDate = (isoDate: string) => new Date(`${isoDate}T12:00:00`)

/** "Monday, 8 February 2027" */
export function formatDate(isoDate: string): string {
  return toDate(isoDate).toLocaleDateString(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** One date in full, or several grouped by month: "8 and 9 February 2027 · 2 March 2027" */
export function formatDates(isoDates: string[]): string {
  const [first, ...others] = isoDates
  if (first && !others.length) return formatDate(first)

  const daysByMonth = new Map<string, string[]>()
  for (const isoDate of isoDates) {
    const date = toDate(isoDate)
    const month = date.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
    daysByMonth.set(month, [...(daysByMonth.get(month) ?? []), String(date.getDate())])
  }

  const list = new Intl.ListFormat(LOCALE)
  return [...daysByMonth].map(([month, days]) => `${list.format(days)} ${month}`).join(' · ')
}
