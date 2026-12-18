// Generates tiny blurred placeholders (~300 bytes each) for every photo in public/images,
// written to app/data/lqip.json. They are inlined in the page so each photo area shows a
// soft preview of itself instantly instead of an empty box. Runs automatically before
// dev / build / generate; re-run `npm run lqip` after swapping images.
import { readdir, writeFile, mkdir } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const imagesDir = join(root, 'public', 'images')
const out = join(root, 'app', 'data', 'lqip.json')

// Skip the logo and share image: they are not shown as large photos.
const skip = new Set(['brand-logo.png', 'footer-ornament.png', 'og-image.jpg'])

const files = (await readdir(imagesDir))
  .filter((f) => ['.png', '.jpg', '.jpeg', '.webp'].includes(extname(f).toLowerCase()) && !skip.has(f))
  .sort()

const result = {}
for (const file of files) {
  const buf = await sharp(join(imagesDir, file))
    .resize({ width: 24 })
    .blur(0.8)
    .webp({ quality: 40 })
    .toBuffer()
  result[`/images/${file}`] = `data:image/webp;base64,${buf.toString('base64')}`
}

await mkdir(dirname(out), { recursive: true })
await writeFile(out, JSON.stringify(result, null, 2) + '\n')
console.log(`lqip: wrote ${files.length} placeholders to app/data/lqip.json`)
