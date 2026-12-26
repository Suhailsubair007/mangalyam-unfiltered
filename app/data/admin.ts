import type { BookingStatus } from '#shared/types/booking'
import type { PhotoSlot } from '#shared/utils/photos'

export type AdminFilter = 'pending' | 'upcoming' | 'closed' | 'past' | 'all'

export type AdminView = 'bookings' | 'photos'

/** All text for the admin page. */
export const adminCopy = {
  pageTitle: 'Admin',
  navigationLabel: 'Admin',
  views: { bookings: 'Bookings', photos: 'Photos' } satisfies Record<AdminView, string>,
  sidebar: {
    collapse: 'Shrink menu',
    expand: 'Expand menu',
    waiting: (count: number) => `${count} to review`,
    signedInAs: 'Signed in as',
  },

  heading: 'Bookings',
  loading: 'Loading bookings…',
  refresh: 'Refresh',
  add: 'Add booking',
  loadFailed: 'We couldn’t load the bookings. Please try again.',

  signOut: {
    button: 'Sign out',
    heading: 'Sign out?',
    text: (email: string) =>
      `You’re signed in as ${email}. You’ll need your password to sign in again.`,
    cancel: 'Stay signed in',
    sending: 'Signing out…',
    failed: 'We couldn’t sign you out. Please try again.',
  },

  login: {
    heading: 'Admin sign in',
    intro: 'Manage your bookings and website photos.',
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

  photos: {
    heading: 'Website photos',
    intro: 'Change the photos on your website. New ones show to visitors within about a minute.',
    areas: {
      hero: { name: 'Main banner', place: 'Top of the home page' },
      'work-1': { name: 'Our work, photo 1', place: 'The little moments' },
      'work-2': { name: 'Our work, photo 2', place: 'Just the two of you' },
      'work-3': { name: 'Our work, photo 3', place: 'The joy of it all' },
      about: { name: 'About us', place: 'Beside the About text' },
      booking: { name: 'Booking window', place: 'Also on the admin sign-in page' },
    } satisfies Record<PhotoSlot, { name: string; place: string }>,
    original: 'Original photo',
    changed: (date: string) => `Changed ${date}`,
    change: 'Change photo',
    changeLabel: (name: string) => `Change photo: ${name}`,
    restore: 'Use original',
    restoreQuestion: 'Remove your photo and show the original again?',
    restoreYes: 'Yes, use original',
    restoreNo: 'Keep my photo',
    restored: 'The original photo is back.',
    saved: 'Photo updated. Visitors will see it within about a minute.',
    loadFailed: 'We couldn’t load the photo details. Please refresh the page.',
    notSetUp: 'Photo storage isn’t set up yet.',
    saveFailed: 'We couldn’t save that. Please try again.',
  },

  photoEditor: {
    close: 'Close',
    choose: 'Choose a photo',
    chooseHint: 'JPG, PNG or WebP. You can also drop one here.',
    chooseAnother: 'Choose another',
    unreadable: 'We couldn’t open that file. Please use a JPG, PNG or WebP photo.',
    tooBig: 'That file is over 40 MB. Please choose a smaller one.',
    small: 'This photo is small, so it may look blurry on big screens.',
    cropLabel: 'Photo position. Drag it, or use the arrow keys.',
    cropHint: 'Drag the photo to choose what shows.',
    zoom: 'Zoom',
    alt: 'Describe the photo',
    altHint: 'One short sentence, for visitors who can’t see it and for Google.',
    altPlaceholder: 'e.g. A bride laughing with her sisters',
    altRequired: 'Please describe the photo.',
    cancel: 'Cancel',
    save: 'Save photo',
    saving: 'Saving…',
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
