import { z } from 'zod'

export const RELEASES_API = 'https://api.github.com/repos/Tantannn/gym-app/releases/latest'

const releaseSchema = z.object({ tag_name: z.string(), html_url: z.url() })

export type LatestRelease = { readonly version: string; readonly url: string }

/** "v1.2.3" or "1.2.3" -> [1, 2, 3]; null when it isn't a plain x.y.z version. */
const parts = (v: string): readonly number[] | null => {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(v.trim())
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null
}

/** True only when both parse and `latest` is strictly ahead: a bad tag never shows a banner. */
export const isNewerVersion = (latest: string, current: string): boolean => {
  const a = parts(latest)
  const b = parts(current)
  if (!a || !b) return false
  for (let i = 0; i < 3; i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0)
    if (diff !== 0) return diff > 0
  }
  return false
}

/** Latest published GitHub release (drafts and pre-releases are never "latest"). Throws on network/shape errors. */
export const fetchLatestRelease = async (signal?: AbortSignal): Promise<LatestRelease> => {
  const res = await fetch(RELEASES_API, { signal, headers: { Accept: 'application/vnd.github+json' } })
  if (!res.ok) throw new Error(`release check failed: ${res.status}`)
  const body = releaseSchema.parse(await res.json())
  return { version: body.tag_name.replace(/^v/, ''), url: body.html_url }
}
