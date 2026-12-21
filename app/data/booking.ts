/** All text and images for the booking window. Validation messages live in shared/utils/booking.ts. */
export const bookingCopy = {
  title: 'Let’s capture your story.',
  intro: 'Tell us a little about your wedding. We’d love to hear from you.',
  image: '/images/reel-couple.png',
  close: 'Close booking',
  steps: { dates: 'Date', details: 'Details' },

  dates: {
    heading: 'When is your wedding?',
    empty: 'Choose one or more dates',
    submit: 'Continue',
    availabilityFailed:
      'We couldn’t load the booked dates. You can still choose your dates and we’ll check them for you.',
    someTaken: 'Sorry, one of your dates has just been booked. Please choose again.',
    taken: (dates: string, count: number, hasOthers: boolean) =>
      `Sorry, ${dates} ${count > 1 ? 'have' : 'has'} just been booked. ${
        hasOthers ? 'Your other dates are still selected.' : 'Please choose another.'
      }`,
  },

  calendar: {
    label: 'Wedding dates',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    selected: 'Selected',
    booked: 'Already booked',
    bookedDay: (day: string) => `${day}, booked`,
  },

  details: {
    heading: 'Tell us about you both',
    changeDates: 'Change',
    changeDatesContext: 'dates',
    name: 'Your name',
    location: 'Wedding location',
    locationPlaceholder: 'e.g. Guruvayur, Thrissur',
    phone: 'Phone',
    email: 'Email',
    contactHint: 'Phone or email, whichever you prefer. We need at least one.',
    message: 'A little about your wedding',
    optional: '(optional)',
    honeypot: 'Leave this empty',
    confirmation: (count: number) =>
      `Your ${count > 1 ? 'dates are' : 'date is'} booked once we confirm with you.`,
    submit: (count: number) => (count > 1 ? 'Request these dates' : 'Request this date'),
    sending: 'Sending…',
    failed: 'Sorry, we couldn’t send your request. Please try again, or',
    failedLink: 'email it to us',
  },

  done: {
    heading: 'Thank you. We’ve received your request.',
    body: 'We’ll be in touch soon to confirm.',
    submit: 'Done',
    instagramLink: 'See us on Instagram',
  },

  /** Fallback email, pre-filled when a request cannot be sent. */
  email: {
    subject: 'Wedding enquiry',
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    dates: (count: number) => (count > 1 ? 'Wedding dates' : 'Wedding date'),
    location: 'Wedding location',
  },
}
