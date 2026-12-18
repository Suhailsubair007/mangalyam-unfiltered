/**
 * Central brand, contact and content data.
 * Edit this file to update copy, contact details, portfolio items or testimonials.
 */

export interface NavLink {
  label: string
  href: `#${string}`
}

export interface WorkItem {
  id: string
  title: string
  image: string
  alt: string
  /** CSS object-position used to keep faces in frame when cropping. */
  focus?: string
  /**
   * Verified, client-approved video URL (e.g. /videos/reel-1.mp4).
   * Leave undefined until real footage and permission are supplied:
   * no play buttons are rendered without it.
   */
  videoSrc?: string
  videoPoster?: string
}

export interface ServiceItem {
  id: string
  title: string
  description: string
}

export interface Testimonial {
  quote: string
  name: string
  context?: string
}

export const site = {
  name: 'Mangalyam Unfiltered',
  tagline: 'Real moments. Forever memories.',
  instagram: {
    handle: '@mangalyam.unfiltered_',
    url: 'https://www.instagram.com/mangalyam.unfiltered_/',
  },
  email: 'thereelweddings@gmail.com',
  /** Official circular logo (transparent PNG). Set to null to fall back to the CSS monogram. */
  logo: '/images/brand-logo.png' as string | null,

  seo: {
    title: 'Mangalyam Unfiltered | Wedding Content Creators in Kerala',
    description:
      'Candid wedding moments, emotional stories and instant wedding reels by Mangalyam Unfiltered.',
    ogImage: '/images/og-image.jpg',
  },

  nav: [
    { label: 'Home', href: '#home' },
    { label: 'Our Work', href: '#work' },
    { label: 'About', href: '#about' },
  ] satisfies NavLink[],

  footerNav: [
    { label: 'Home', href: '#home' },
    { label: 'Our Work', href: '#work' },
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Book your date', href: '#book' },
  ] satisfies NavLink[],

  hero: {
    eyebrow: 'Wedding content creation',
    title: 'The moments in between.',
    body: 'Real emotions. Instant reels. Memories ready to relive.',
    image: '/images/hero-wedding.png',
    imageAlt:
      'A bride and groom in traditional Kerala wedding attire laughing together beside a lit brass lamp',
  },

  work: {
    title: 'Your wedding, unfiltered.',
    intro: 'All the little moments, captured as they happen.',
    /** True while the images are illustrative concepts rather than real client work. */
    isPreview: true,
    items: [
      {
        id: 'little-moments',
        title: 'The little moments.',
        image: '/images/reel-mother.png',
        alt: 'A mother kissing the forehead of her daughter, a bride wearing jasmine flowers and gold jewellery',
        focus: '50% 30%',
      },
      {
        id: 'two-of-you',
        title: 'Just the two of you.',
        image: '/images/reel-couple.png',
        alt: 'A bride and groom wearing jasmine garlands, laughing together during the ceremony',
        focus: '50% 25%',
      },
      {
        id: 'joy-of-it-all',
        title: 'The joy of it all.',
        image: '/images/reel-celebration.png',
        alt: 'Wedding guests in kasavu saris and mundus dancing and celebrating together',
        focus: '50% 35%',
      },
    ] as WorkItem[],
  },

  about: {
    title: 'For the moments you didn’t know you needed.',
    body: 'We capture the little moments that make your wedding yours — the joyful chaos, the quiet glances and the emotions that unfold naturally. Thoughtfully filmed and made to be relived, shared and remembered.',
    image: '/images/hero-wedding.png',
    imageAlt: 'A bride in a gold-bordered sari, laughing openly during her wedding ceremony',
    focus: '74% 40%',
  },

  services: {
    title: 'Every moment deserves to be remembered.',
    intro:
      'Instant reels are at the heart of what we do — so the day can be relived and shared while it still feels close.',
    items: [
      { id: 'reels', title: 'Wedding reels', description: 'Social-ready wedding content.' },
      {
        id: 'candid',
        title: 'Candid storytelling',
        description: 'Real, unscripted moments and emotions.',
      },
      {
        id: 'bts',
        title: 'Behind the scenes',
        description: 'The moments beyond the main ceremony.',
      },
    ] satisfies ServiceItem[],
  },

  /** Add real, client-approved quotes here. The section stays hidden while empty. */
  testimonials: [] as Testimonial[],

  booking: {
    title: 'Let’s capture your story.',
    body: 'Tell us a little about your wedding. We’d love to hear from you.',
  },
} as const
