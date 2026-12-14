import { useEffect, useState } from 'react'
import { savedPhoto } from '../../../exercises/photoCache'

type Found = { readonly url: string; readonly src: string | null }

/**
 * The saved copy of a full-size photo when there is one (works offline), else the CDN url.
 * undefined while looking (a few ms), so the network isn't hit for a photo that is saved.
 */
export const useOfflinePhoto = (url: string): string | undefined => {
  const [found, setFound] = useState<Found | null>(null)

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | null = null
    void savedPhoto(url)
      .catch(() => null)
      .then((blob) => {
        if (cancelled) return
        objectUrl = blob && URL.createObjectURL(blob)
        setFound({ url, src: objectUrl })
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [url])

  if (found?.url !== url) return undefined
  return found.src ?? url
}
