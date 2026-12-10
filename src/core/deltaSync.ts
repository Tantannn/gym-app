import { serverTimestamp, Timestamp, type DocumentData } from 'firebase/firestore'

// Delta sync: the UI reads the offline cache (free); the server is only asked for docs changed since the
// newest one cached. Every write stamps `updatedAt` with the server clock (device clocks can't be trusted),
// and deletes become tombstones so other devices hear about them.

export const UPDATED_AT = 'updatedAt'

/** Spread into every write. */
export const syncStamp = () => ({ [UPDATED_AT]: serverTimestamp() })

/** Replaces deleteDoc: a deleted doc must still "change" for delta queries to see it. */
export const tombstone = () => ({ deleted: true, ...syncStamp() })

export const isTombstone = (data: DocumentData): boolean => data.deleted === true

type CachedStamp = { readonly pending: boolean; readonly updatedAt: unknown }

/** Newest server-confirmed stamp in the cache. Pending local writes don't count: their time isn't known yet. */
export const latestServerStamp = (docs: readonly CachedStamp[]): Timestamp | null => {
  let latest: Timestamp | null = null
  for (const d of docs) {
    if (d.pending || !(d.updatedAt instanceof Timestamp)) continue
    // valueOf() is Firestore's sortable string form: keeps nanoseconds, so ">" in the query won't refetch it.
    if (!latest || d.updatedAt.valueOf() > latest.valueOf()) latest = d.updatedAt
  }
  return latest
}

export type DeltaPlan = { readonly kind: 'full' } | { readonly kind: 'since'; readonly after: Timestamp }

/**
 * Full download the first time on this device (or if the cache was wiped); after that only changes.
 * Docs written before stamps existed are already cached, so "since the epoch" is enough when none is stamped.
 */
export const planDelta = (syncedBefore: boolean, cachedCount: number, latest: Timestamp | null): DeltaPlan =>
  !syncedBefore || cachedCount === 0 ? { kind: 'full' } : { kind: 'since', after: latest ?? Timestamp.fromMillis(0) }

// "Synced once" markers, per collection path. Device-local by nature, like the cache they describe.
const MARKER_PREFIX = 'fsSynced:'

export const hasSyncedBefore = (path: string): boolean => {
  try {
    return localStorage.getItem(MARKER_PREFIX + path) !== null
  } catch {
    return false
  }
}

export const markSynced = (path: string): void => {
  try {
    localStorage.setItem(MARKER_PREFIX + path, new Date().toISOString())
  } catch {
    /* next start does a full download again: costs reads, loses nothing */
  }
}

/** Next start downloads everything again (repairs a device that missed changes, e.g. hard deletes elsewhere). */
export const forgetSyncMarkers = (): void => {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(MARKER_PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* nothing to forget */
  }
}
