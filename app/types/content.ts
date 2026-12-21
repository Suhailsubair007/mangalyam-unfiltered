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
  focus: string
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
