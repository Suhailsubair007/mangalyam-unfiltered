/** Details of uploaded photos. Empty until loadUploadedPhotos() has run. */
export const useUploadedPhotos = () => useState<UploadedPhotos>('uploaded-photos', () => ({}))

/**
 * The page is built ahead of time, so descriptions of newer photos are loaded afterwards.
 * The photos themselves never wait for this.
 */
export async function loadUploadedPhotos(options: { fresh?: boolean } = {}) {
  const uploaded = useUploadedPhotos()
  const response = await $fetch('/api/photos', { cache: options.fresh ? 'reload' : 'default' })
  uploaded.value = response.photos
}
