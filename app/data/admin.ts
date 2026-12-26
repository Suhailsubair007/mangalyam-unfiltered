import type { BookingStatus } from '#shared/types/booking'

export type AdminFilter = 'pending' | 'upcoming' | 'closed' | 'past' | 'all'

/** All text for the admin page. */
export const adminCopy = {
  pageTitle: 'Bookings admin',
  heading: 'Bookings',
  loading: 'Loading bookings…',
  refresh: 'Refresh',
  add: 'Add booking',
  loadFailed: 'We couldn’t load the bookings. Please try again.',

  signOut: {
    button: 'Sign out',
    heading: 'Sign out?',
    text: 'You’ll need your email and password to sign in again.',
    cancel: 'Stay signed in',
    sending: 'Signing out…',
    failed: 'We couldn’t sign you out. Please try again.',
  },

  login: {
    heading: 'Admin sign in',
    intro: 'Manage your wedding bookings.',
    email: 'Email',
    password: 'Password',
    show: 'Show',
    hide: 'Hide',
    showPassword: 'Show password',
    back: 'Back to website',
    submit: 'Sign in',
    sending: 'Signing in…',
    wrong: 'Wrong email or password.',
    notAdmin: 'This account doesn’t have admin access.',
    tooMany: 'Too many attempts. Please wait a few minutes and try again.',
    failed: 'We couldn’t sign you in. Please try again.',
  },

  filterLabel: 'Show',
  filters: {
    pending: 'To review',
    upcoming: 'Confirmed',
    closed: 'Declined & cancelled',
    past: 'Past',
    all: 'All',
  } satisfies Record<AdminFilter, string>,
  empty: {
    pending: 'No requests waiting. You’re all caught up.',
    upcoming: 'No confirmed bookings coming up.',
    closed: 'No declined or cancelled bookings.',
    past: 'No past bookings.',
    all: 'No bookings yet.',
  } satisfies Record<AdminFilter, string>,
  search: 'Search bookings',
  searchPlaceholder: 'Name, phone, place or date',
  noMatches: 'No bookings match your search.',

  statuses: {
    pending: 'To review',
    confirmed: 'Confirmed',
    declined: 'Declined',
    cancelled: 'Cancelled',
  } satisfies Record<BookingStatus, string>,

  /** Shown briefly after a change. */
  notices: {
    confirmed: 'Booking approved. Its dates now show as booked.',
    declined: 'Request declined.',
    cancelled: 'Booking cancelled. Its dates are free again.',
    pending: 'Moved back to review.',
    added: 'Booking added. Its dates now show as booked.',
  } satisfies Record<BookingStatus | 'added', string>,

  booking: {
    phone: 'Phone',
    email: 'Email',
    location: 'Location',
    message: 'Message',
    received: (date: string) => `Requested ${date}`,
    added: (date: string) => `Added by you ${date}`,
    conflict: (dates: string) => `Already booked: ${dates}`,
    approve: 'Approve',
    decline: 'Decline',
    cancel: 'Cancel booking',
    cancelQuestion: 'Cancel this booking and free its dates?',
    cancelYes: 'Yes, cancel it',
    cancelNo: 'Keep it',
    reopen: 'Move back to review',
    saveFailed: 'We couldn’t save that. Please try again.',
    dateTaken: 'One of these dates is already confirmed for another booking.',
  },

  form: {
    heading: 'Add a booking',
    intro: 'It’s confirmed straight away, and its dates show as booked on the website.',
    close: 'Close',
    cancel: 'Cancel',
    noDates: 'Choose one or more dates',
    name: 'Name or reason',
    namePlaceholder: 'e.g. Anjali & Rahul, or Day off',
    location: 'Location',
    phone: 'Phone',
    email: 'Email',
    message: 'Notes',
    optional: '(optional)',
    submit: 'Add booking',
    sending: 'Adding…',
  },
}
