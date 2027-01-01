// The workout's own timer and stopwatch, started by hand (the rest timer runs by itself: restTimer.ts).
// Deadline-based, so both stay right after the app was in the background.

/** totalSec: the length picked, kept after a reset so the same timer can be started again. */
export type Timer = { readonly totalSec: number } & (
  | { readonly kind: 'idle' }
  | { readonly kind: 'running'; readonly endsAt: number }
  | { readonly kind: 'paused'; readonly remainingMs: number }
  | { readonly kind: 'done' }
)

/** startedAt is moved forward by pauses, so elapsed is always now - startedAt. */
export type Stopwatch =
  | { readonly kind: 'idle' }
  | { readonly kind: 'running'; readonly startedAt: number }
  | { readonly kind: 'paused'; readonly elapsedMs: number }

export const MIN_TIMER_SEC = 15
export const MAX_TIMER_SEC = 3600

export const startTimer = (totalSec: number, now: number): Timer => ({ kind: 'running', totalSec, endsAt: now + totalSec * 1000 })

export const pauseTimer = (t: Timer, now: number): Timer =>
  t.kind === 'running' ? { kind: 'paused', totalSec: t.totalSec, remainingMs: Math.max(0, t.endsAt - now) } : t

export const resumeTimer = (t: Timer, now: number): Timer =>
  t.kind === 'paused' ? { kind: 'running', totalSec: t.totalSec, endsAt: now + t.remainingMs } : t

/** Whole seconds left, capped at the total: a clock read just before the start must not show 1:01 of 1:00. */
export const timerRemainingSec = (t: Timer, now: number): number => {
  switch (t.kind) {
    case 'idle':
      return t.totalSec
    case 'running':
      return Math.min(t.totalSec, Math.max(0, Math.ceil((t.endsAt - now) / 1000)))
    case 'paused':
      return Math.ceil(t.remainingMs / 1000)
    case 'done':
      return 0
  }
}

/** Starts from zero, or goes on after a pause. */
export const runStopwatch = (s: Stopwatch, now: number): Stopwatch => {
  if (s.kind === 'running') return s
  return { kind: 'running', startedAt: now - (s.kind === 'paused' ? s.elapsedMs : 0) }
}

export const pauseStopwatch = (s: Stopwatch, now: number): Stopwatch =>
  s.kind === 'running' ? { kind: 'paused', elapsedMs: Math.max(0, now - s.startedAt) } : s

export const stopwatchSec = (s: Stopwatch, now: number): number => {
  switch (s.kind) {
    case 'idle':
      return 0
    case 'running':
      return Math.max(0, Math.floor((now - s.startedAt) / 1000))
    case 'paused':
      return Math.floor(s.elapsedMs / 1000)
  }
}
