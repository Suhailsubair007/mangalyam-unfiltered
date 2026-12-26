/** Descriptions of the uploaded photos, and when each one changed. */
export default defineEventHandler(async (event): Promise<{ photos: UploadedPhotos }> => {
  setHeader(event, 'Cache-Control', 'public, max-age=60')
  return { photos: await readUploadedPhotos(event) }
})
