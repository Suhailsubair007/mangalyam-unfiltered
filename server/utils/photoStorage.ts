import type { H3Event } from 'h3'

/** The parts of Cloudflare's R2 API used here. */
interface StoredObject {
  httpEtag: string
  httpMetadata?: { contentType?: string }
  /** Missing when the browser already has this version. */
  body?: ReadableStream
  json<T>(): Promise<T>
}

interface PhotoBucket {
  get(
    key: string,
    options?: { onlyIf?: { etagDoesNotMatch: string } },
  ): Promise<StoredObject | null>
  put(
    key: string,
    value: ArrayBuffer | string,
    options?: { httpMetadata?: { contentType: string } },
  ): Promise<unknown>
  delete(keys: string[]): Promise<void>
}

interface CloudflareEnv {
  /** R2 bucket, connected in wrangler.jsonc. */
  PHOTOS?: PhotoBucket
  /** The site's static files. Not available in `npm run dev`. */
  ASSETS?: { fetch(url: URL | string, init?: RequestInit): Promise<Response> }
}

const INDEX_KEY = 'photos/index.json'

export function cloudflareEnv(event: H3Event): CloudflareEnv {
  return (event.context.cloudflare as { env?: CloudflareEnv } | undefined)?.env ?? {}
}

/** The photo bucket, for changes that cannot go ahead without it. */
export function usePhotoBucket(event: H3Event): PhotoBucket {
  const bucket = cloudflareEnv(event).PHOTOS
  if (!bucket) {
    console.error('The PHOTOS bucket is not connected (see wrangler.jsonc).')
    throw createError({ statusCode: 503, statusMessage: 'Photo storage is not set up' })
  }
  return bucket
}

export const photoKey = (slot: PhotoSlot, size: string) => `photos/${slot}/${size}`

export async function readUploadedPhotos(event: H3Event): Promise<UploadedPhotos> {
  const index = await cloudflareEnv(event).PHOTOS?.get(INDEX_KEY)
  return index ? await index.json<UploadedPhotos>() : {}
}

export async function writeUploadedPhotos(event: H3Event, photos: UploadedPhotos) {
  await usePhotoBucket(event).put(INDEX_KEY, JSON.stringify(photos), {
    httpMetadata: { contentType: 'application/json' },
  })
}

/** The photo area named in the URL. */
export function requirePhotoSlot(event: H3Event): PhotoSlot {
  const slot = getRouterParam(event, 'slot')
  if (!isPhotoSlot(slot)) throw createError({ statusCode: 404, statusMessage: 'Unknown photo' })
  return slot
}

/** Reads the type from the file itself, because the type a browser sends can be faked. */
export function detectPhotoType(data: ArrayBuffer): 'image/webp' | 'image/jpeg' | undefined {
  const bytes = new Uint8Array(data, 0, Math.min(12, data.byteLength))
  const text = String.fromCharCode(...bytes)
  if (text.startsWith('RIFF') && text.slice(8, 12) === 'WEBP') return 'image/webp'
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
}
