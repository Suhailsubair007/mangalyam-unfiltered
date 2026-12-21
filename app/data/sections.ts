import type { ServiceItem, Testimonial, WorkItem } from '~/types/content'

/** Text and images for each section of the landing page, in page order. */

export const hero = {
  eyebrow: 'Wedding content creation',
  /** Each entry is kept on its own line. */
  titleLines: ['The moments', 'in between.'],
  body: 'Real emotions. Instant reels. Memories ready to relive.',
  image: '/images/hero-wedding.png',
  imageAlt:
    'A bride and groom in traditional Kerala wedding attire laughing together beside a lit brass lamp',
  focus: '60% 38%',
  workLink: 'See our work',
  pointsLabel: 'What you get',
  points: ['Candid moments', 'Instant reels', 'Kerala weddings'],
} as const

export const work = {
  label: 'Our work',
  title: 'Your wedding, unfiltered.',
  intro: 'All the little moments, captured as they happen.',
  instagramLink: 'View more on Instagram',
  playLabel: 'Play reel:',
  closeLabel: 'Close video',
  /** True while the images are illustrative concepts rather than real client work. */
  isPreview: true,
  previewNotice: 'Concept imagery while our portfolio is being curated. Real reels are on',
  previewLink: 'Instagram',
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
}

export const about = {
  label: 'About us',
  title: 'For the moments you didn’t know you needed.',
  body: 'We capture the little moments that make your wedding yours — the joyful chaos, the quiet glances and the emotions that unfold naturally. Thoughtfully filmed and made to be relived, shared and remembered.',
  image: '/images/hero-wedding.png',
  imageAlt: 'A bride in a gold-bordered sari, laughing openly during her wedding ceremony',
  focus: '74% 40%',
} as const

export const services = {
  label: 'What we do',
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
  ] as ServiceItem[],
}

export const testimonials = {
  title: 'Kind words',
  /** Add real, client-approved quotes here. The section stays hidden while empty. */
  items: [] as Testimonial[],
}
