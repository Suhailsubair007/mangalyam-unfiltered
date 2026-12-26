// Prepares the original photos: crops each one to its area on the page and saves every size
// to public/original-photos. They are shown until an admin uploads a replacement.
// Runs automatically before dev / build; re-run `npm run photos` after changing one.
import { mkdir, readFile, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'public', 'original-photos')
const slots = JSON.parse(await readFile(join(root, 'shared', 'data', 'photos.json'), 'utf8'))

await rm(out, { recursive: true, force: true })

await Promise.all(
  Object.entries(slots).map(async ([slot, { original, ratio, focus, widths }]) => {
    const source = join(root, 'public', 'images', original)
    const { width, height } = await sharp(source).metadata()
    const shape = ratio[0] / ratio[1]
    const crop = {
      width: Math.round(Math.min(width, height * shape)),
      height: Math.round(Math.min(height, width / shape)),
    }
    const area = {
      ...crop,
      left: Math.round(((width - crop.width) * focus[0]) / 100),
      top: Math.round(((height - crop.height) * focus[1]) / 100),
    }

    await mkdir(join(out, slot), { recursive: true })
    const cropped = () => sharp(source).extract(area)
    await Promise.all([
      ...widths.map((size) =>
        cropped()
          .resize({ width: Math.min(size, crop.width) })
          .webp({ quality: 72 })
          .toFile(join(out, slot, `${size}.webp`)),
      ),
      cropped()
        .resize({ width: 24 })
        .blur(0.8)
        .webp({ quality: 40 })
        .toFile(join(out, slot, 'preview.webp')),
    ])
  }),
)
console.log(`photos: prepared ${Object.keys(slots).length} originals in public/original-photos`)
