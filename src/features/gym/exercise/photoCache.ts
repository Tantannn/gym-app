import { photoUrls } from './exerciseMedia'
import { DATASET_SHA, EXERCISE_MEDIA } from './exerciseMedia.generated'

// Full-size photos (exercise page), downloaded once over Wi-Fi into Cache Storage: persistent, unlike the
// WebView's HTTP cache, which only keeps what was opened and may evict it. Thumbnails are bundled instead
// (scripts/gen-exercise-thumbs.mjs). Named per dataset version, so an update re-downloads and drops the old set.
const CACHE_PREFIX = 'exercise-photos-'
const CACHE_NAME = `${CACHE_PREFIX}${DATASET_SHA}`
const PARALLEL = 4

type Connection = { readonly type?: string; readonly saveData?: boolean }
type WatchedConnection = Connection & Pick<EventTarget, 'addEventListener' | 'removeEventListener'>

/** Start and end photo of every library exercise that has one. */
export const allPhotoUrls = (): string[] => [
  ...new Set(Object.values(EXERCISE_MEDIA).flatMap((m) => (m.photo ? photoUrls(m.photo) : []))),
]

/** Wi-Fi or ethernet, Data Saver off. No Network Information API (desktop browsers) counts as no. */
export const isUnmetered = (c: Connection | undefined): boolean =>
  c !== undefined && !c.saveData && (c.type === 'wifi' || c.type === 'ethernet')

const connection = (): WatchedConnection | undefined => (navigator as Navigator & { connection?: WatchedConnection }).connection
const hasCacheApi = () => typeof caches !== 'undefined'
const canDownload = () => navigator.onLine && isUnmetered(connection())

/** The saved copy, or null when it isn't saved (yet). */
export const savedPhoto = async (url: string): Promise<Blob | null> => {
  if (!hasCacheApi()) return null
  const hit = await caches.match(url, { cacheName: CACHE_NAME })
  return hit ? hit.blob() : null
}

let running = false

const downloadMissing = async (): Promise<void> => {
  if (running || !hasCacheApi() || !canDownload()) return
  running = true
  try {
    for (const key of await caches.keys()) {
      if (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME) await caches.delete(key)
    }
    const cache = await caches.open(CACHE_NAME)
    const saved = new Set((await cache.keys()).map((r) => r.url))
    const missing = allPhotoUrls().filter((u) => !saved.has(u))
    for (let i = 0; i < missing.length; i += PARALLEL) {
      if (!canDownload()) return // left Wi-Fi: the rest waits for the next run
      await Promise.all(
        missing.slice(i, i + PARALLEL).map(async (url) => {
          try {
            const res = await fetch(url)
            if (res.ok) await cache.put(url, res)
          } catch {
            // Network blip: retried on the next run.
          }
        }),
      )
    }
  } finally {
    running = false
  }
}

/** Downloads what is missing now and whenever the phone is back on Wi-Fi. Returns the teardown. */
export const keepPhotosDownloaded = (): (() => void) => {
  const run = () => void downloadMissing()
  const conn = connection()
  run()
  window.addEventListener('online', run)
  conn?.addEventListener('change', run)
  return () => {
    window.removeEventListener('online', run)
    conn?.removeEventListener('change', run)
  }
}
