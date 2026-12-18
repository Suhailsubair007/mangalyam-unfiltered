import lqip from '~/data/lqip.json'

/** Inline style that paints a blurred preview of a photo behind it while the real image loads. */
export function placeholderStyle(src: string, position = '50% 50%') {
  const uri = (lqip as Record<string, string>)[src]
  if (!uri) return undefined
  return {
    backgroundImage: `url("${uri}")`,
    backgroundSize: 'cover',
    backgroundPosition: position,
  }
}
