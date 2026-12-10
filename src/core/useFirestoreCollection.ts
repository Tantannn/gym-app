import { skipToken, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { onSnapshot, query, where, type CollectionReference, type Query, type QuerySnapshot } from 'firebase/firestore'
import { useEffect } from 'react'
import { hasSyncedBefore, latestServerStamp, markSynced, planDelta, UPDATED_AT } from './deltaSync'
import { clearPendingWrites, reportPendingWrites } from './syncStatus'

/**
 * Firestore collection -> query cache, billed only for changes (see deltaSync.ts):
 *  1. a cache-only listener on `sorted` feeds the UI: free, instant, includes local/offline writes;
 *  2. a server listener asks only for docs changed since the newest cached one; what it receives lands in the
 *     cache, which re-fires listener 1. Its own results are otherwise ignored.
 */
export const useFirestoreCollection = <T,>(
  key: QueryKey,
  collectionRef: CollectionReference,
  sorted: Query,
  map: (snap: QuerySnapshot) => T[],
) => {
  const client = useQueryClient()
  const keyHash = JSON.stringify(key)

  // key/query objects are recreated each render; keyHash identifies the subscription.
  useEffect(() => {
    const path = collectionRef.path
    let stopServer: (() => void) | null = null
    let waitingForServer = false

    const show = (snap: QuerySnapshot) => client.setQueryData(key, map(snap))

    const startServer = (cache: QuerySnapshot) => {
      const stamps = cache.docs.map((d) => ({
        pending: d.metadata.hasPendingWrites,
        updatedAt: d.get(UPDATED_AT, { serverTimestamps: 'none' }),
      }))
      const plan = planDelta(hasSyncedBefore(path), cache.size, latestServerStamp(stamps))
      // First run on this device: show nothing (not "empty") until the download lands.
      waitingForServer = plan.kind === 'full' && cache.empty
      const target = plan.kind === 'full' ? collectionRef : query(collectionRef, where(UPDATED_AT, '>', plan.after))
      stopServer = onSnapshot(
        target,
        (snap) => {
          if (!snap.metadata.fromCache) markSynced(path)
          // Offline first run, or truly empty: nothing will reach the cache listener, so say "empty" now.
          if (waitingForServer && snap.empty) {
            waitingForServer = false
            client.setQueryData(key, [])
          }
        },
        (err) => console.error('[firestore]', keyHash, err),
      )
    }

    let first = true
    const stopCache = onSnapshot(
      sorted,
      // Metadata changes too, so the sync indicator sees pending writes get acknowledged.
      { source: 'cache', includeMetadataChanges: true },
      (snap) => {
        reportPendingWrites(keyHash, snap.metadata.hasPendingWrites)
        if (first) {
          first = false
          startServer(snap)
          if (!waitingForServer) show(snap)
          return
        }
        // Metadata-only events carry no data change; skip them to avoid re-renders.
        if (snap.docChanges().length === 0 && !waitingForServer) return
        if (snap.empty && waitingForServer) return
        waitingForServer = false
        show(snap)
      },
      (err) => console.error('[firestore]', keyHash, err),
    )
    return () => {
      stopCache()
      stopServer?.()
      clearPendingWrites(keyHash)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, keyHash])

  // Data only ever comes from the listeners above: no fetch here (it used to double every read).
  return useQuery<T[]>({ queryKey: key, queryFn: skipToken, staleTime: Infinity })
}
