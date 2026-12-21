import { site } from '~/data/site'
import type { NavLink } from '~/types/content'

/** Navigation links and the text used in the header, footer and shared links. */

const navigation: NavLink[] = [
  { label: 'Home', href: '#home' },
  { label: 'Our Work', href: '#work' },
  { label: 'About', href: '#about' },
]

/** Any link to this hash opens the booking window (see useBookingModal). */
export const bookingLink = { label: 'Book your date', href: '#book' } as const satisfies NavLink

export const skipLinkLabel = 'Skip to content'
export const newTabLabel = '(opens in a new tab)'

export const header = {
  navigation,
  homeLabel: `${site.name} — home`,
  navigationLabel: 'Primary',
  mobileNavigationLabel: 'Mobile',
  bookingLabel: 'Book Your Date',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
}

export const footer = {
  navigation: [...navigation, { label: 'Services', href: '#services' }] satisfies NavLink[],
  homeLabel: `${site.name} — back to top`,
  navigationLabel: 'Footer',
  followPrefix: 'Follow on',
  instagram: 'Instagram',
  backToTop: 'Back to top ↑',
  ornament: '/images/footer-ornament.png',
}
