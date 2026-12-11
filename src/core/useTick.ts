import { useEffect, useState } from 'react'

/**
 * Current time, refreshed every second while `active`. For clocks/countdowns, not animation.
 * A new `resyncKey` (e.g. a new deadline) re-reads the clock at once and restarts the second ticks from there.
 */
export const useTick = (active = true, resyncKey?: unknown): number => {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!active) return
    const sync = () => setNow(Date.now())
    sync()
    const id = setInterval(sync, 1000)
    return () => clearInterval(id)
  }, [active, resyncKey])

  return now
}
