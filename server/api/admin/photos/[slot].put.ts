const MAX_UPLOAD = 12 * 1024 * 1024

const invalid = (statusMessage: string) => createError({ statusCode: 422, statusMessage })

/** Replaces the photo in one area. The admin page sends every size, already cropped. */
export default defineEventHandler(async (event): Promise<{ photos: UploadedPhotos }> => {
  await useAdminSupabase(event)
  const slot = requirePhotoSlot(event)
  const bucket = usePhotoBucket(event)

  if (Number(getHeader(event, 'content-length') ?? 0) > MAX_UPLOAD) {
    throw createError({ statusCode: 413, statusMessage: 'Photo is too large' })
  }

  const form = await readFormData(event).catch(() => {
    throw invalid('Invalid upload')
  })
  const alt = String(form.get('alt') ?? '').trim()
  if (!alt || alt.length > PHOTO_ALT_LIMIT) throw invalid('Invalid description')

  // Check every file before saving any.
  const files = await Promise.all(
    photoSizes(slot).map(async (size) => {
      const file = form.get(size)
      if (!file || typeof file === 'string') throw invalid(`Missing size: ${size}`)
      const data = await file.arrayBuffer()
      const contentType = detectPhotoType(data)
      if (!contentType) throw invalid('Not a photo')
      return { size, data, contentType }
    }),
  )

  await Promise.all(
    files.map(({ size, data, contentType }) =>
      bucket.put(photoKey(slot, size), data, { httpMetadata: { contentType } }),
    ),
  )
  const photos = { ...(await readUploadedPhotos(event)), [slot]: { alt, updatedAt: Date.now() } }
  await writeUploadedPhotos(event, photos)
  return { photos }
})
