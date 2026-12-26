import photos from '../data/photos.json'

/**
 * The photo areas an admin can change. Each has an original photo in public/images, and each
 * photo is stored in several widths, cropped to the area's shape.
 */
export type PhotoSlot = keyof typeof photos

export const PHOTO_SLOTS = Object.keys(photos) as PhotoSlot[]

/** A tiny version, shown blurred while the real photo loads. */
export const PHOTO_PREVIEW = 'preview'
export const PHOTO_PREVIEW_WIDTH = 24

export const PHOTO_ALT_LIMIT = 200

/** Details of the photos an admin has uploaded. Areas still using the original are left out. */
export type UploadedPhotos = Partial<Record<PhotoSlot, { alt: string; updatedAt: number }>>

export function isPhotoSlot(value: unknown): value is PhotoSlot {
  return PHOTO_SLOTS.includes(value as PhotoSlot)
}

export function photoWidths(slot: PhotoSlot): number[] {
  return photos[slot].widths
}

/** Every stored version of a photo: each width, plus the tiny preview. */
export function photoSizes(slot: PhotoSlot): string[] {
  return [...photoWidths(slot).map(String), PHOTO_PREVIEW]
}

/** Width divided by height. */
export function photoRatio(slot: PhotoSlot): number {
  const [width = 1, height = 1] = photos[slot].ratio
  return width / height
}

/** CSS object-position that keeps faces in view when the photo is cropped further. */
export function photoFocus(slot: PhotoSlot): string {
  const [x, y] = photos[slot].focus
  return `${x}% ${y}%`
}

/** Always the current photo. The version is only for showing a change straight away. */
export function photoUrl(slot: PhotoSlot, size: number | string, version?: number): string {
  return `/media/${slot}/${size}${version ? `?v=${version}` : ''}`
}
