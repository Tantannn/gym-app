import { Capacitor } from '@capacitor/core'
import { useQuery } from '@tanstack/react-query'
import { fetchLatestRelease, isNewerVersion, type LatestRelease } from './updateLogic'

const HOUR_MS = 60 * 60 * 1000

/** The newer release, if the installed app is behind. Android app only: the web build is always current. */
export const useUpdateAvailable = (): LatestRelease | null => {
  const { data } = useQuery({
    queryKey: ['latest-release'],
    queryFn: ({ signal }) => fetchLatestRelease(signal),
    enabled: Capacitor.isNativePlatform(),
    staleTime: HOUR_MS,
    retry: false,
  })
  return data && isNewerVersion(data.version, __APP_VERSION__) ? data : null
}
