// Bundles a small start-position thumbnail per library exercise into public/exercise-thumbs/<photo>.webp,
// so lists, the workout screen and the notification have photos offline. Full photos (exercise page)
// still come from the CDN. Reads the photo ids from exerciseMedia.generated.ts; keeps files it already has.
// Run after scripts/gen-exercise-media.mjs: node scripts/gen-exercise-thumbs.mjs   (add --force to redo all)
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const SIZE = 192 // px square: about 3x a 44px list avatar, and the notification's large icon
const QUALITY = 72
const PARALLEL = 6

const root = join(import.meta.dirname, '..')
const generated = readFileSync(join(root, 'src/features/gym/exercises/exerciseMedia.generated.ts'), 'utf8')
const sha = generated.match(/DATASET_SHA = '([0-9a-f]+)'/)?.[1]
if (!sha) throw new Error('DATASET_SHA not found in exerciseMedia.generated.ts')
const photos = [...new Set([...generated.matchAll(/photo: '([^']+)'/g)].map((m) => m[1]))]

const outDir = join(root, 'public/exercise-thumbs')
mkdirSync(outDir, { recursive: true })
const force = process.argv.includes('--force')

// Drop thumbnails of photos no longer in the dataset.
for (const f of readdirSync(outDir)) {
  if (!photos.includes(f.replace(/\.webp$/, ''))) rmSync(join(outDir, f))
}

const base = `https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@${sha}/exercises`
const todo = photos.filter((p) => force || !existsSync(join(outDir, `${p}.webp`)))
const failed = []

const make = async (photo) => {
  const res = await fetch(`${base}/${photo}/0.jpg`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(SIZE, SIZE, { fit: 'cover' })
    .webp({ quality: QUALITY })
    .toFile(join(outDir, `${photo}.webp`))
}

for (let i = 0; i < todo.length; i += PARALLEL) {
  await Promise.all(
    todo.slice(i, i + PARALLEL).map((p) =>
      make(p).catch((err) => failed.push(`${p}: ${err.message}`)),
    ),
  )
}

const bytes = readdirSync(outDir).reduce((sum, f) => sum + readFileSync(join(outDir, f)).length, 0)
console.log(`${photos.length} photos, ${todo.length - failed.length} made, ${(bytes / 1024).toFixed(0)} KB in total`)
if (failed.length) {
  console.error(`failed (the app falls back to the CDN photo, then initials):\n  ${failed.join('\n  ')}`)
  process.exitCode = 1
}
