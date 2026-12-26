/** The part of a photo to keep: zoom from 1 up, and position from 0 to 1 on each axis. */
export interface PhotoCrop {
  zoom: number
  x: number
  y: number
}

/** The kept area in the photo's own pixels, always in the given shape. */
export function cropArea(photo: HTMLImageElement, ratio: number, { zoom, x, y }: PhotoCrop) {
  const { naturalWidth, naturalHeight } = photo
  const width = Math.min(naturalWidth, naturalHeight * ratio) / zoom
  const height = width / ratio
  return {
    width,
    height,
    left: (naturalWidth - width) * x,
    top: (naturalHeight - height) * y,
  }
}

export function openPhoto(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const photo = new Image()
    photo.onload = () => resolve(photo)
    photo.onerror = () => reject(new Error('Unreadable photo'))
    photo.src = url
  })
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, 0.82))
}

/**
 * Draws the kept area at the given width. Redrawing also removes hidden details such as the
 * place the photo was taken. Safari cannot save WebP, so it saves JPEG instead.
 */
export async function drawCrop(
  photo: HTMLImageElement,
  ratio: number,
  crop: PhotoCrop,
  width: number,
): Promise<Blob> {
  const area = cropArea(photo, ratio, crop)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(Math.min(width, area.width)))
  canvas.height = Math.max(1, Math.round(canvas.width / ratio))

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available')
  // JPEG has no transparency, so see-through areas become white instead of black.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    photo,
    area.left,
    area.top,
    area.width,
    area.height,
    0,
    0,
    canvas.width,
    canvas.height,
  )

  const webp = await toBlob(canvas, 'image/webp')
  const blob = webp?.type === 'image/webp' ? webp : await toBlob(canvas, 'image/jpeg')
  if (!blob) throw new Error('Could not prepare the photo')
  return blob
}
