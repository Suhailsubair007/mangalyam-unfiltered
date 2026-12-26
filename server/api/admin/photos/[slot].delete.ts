/** Goes back to the original photo in one area. */
export default defineEventHandler(async (event): Promise<{ photos: UploadedPhotos }> => {
  await useAdminSupabase(event)
  const slot = requirePhotoSlot(event)

  await usePhotoBucket(event).delete(photoSizes(slot).map((size) => photoKey(slot, size)))
  const { [slot]: _removed, ...photos } = await readUploadedPhotos(event)
  await writeUploadedPhotos(event, photos)
  return { photos }
})
