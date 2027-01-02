// The workout's own timer and stopwatch, started by hand (the rest timer runs by itself: restTimer.ts).
// Deadline-based, so both stay right after the app was in the background.

/**
 * totalSec: the length picked, kept after a reset so the same timer can be started again.
 * spanSec: this run's full length, moved by -15/+15; the progress bar measures against it.
 */
export type Timer = { readonly totalSec: number } & (
  | { readonly kind: 'idle' }
  | { readonly kind: 'running'; readonly endsAt: number; readonly spanSec: number }
  | { readonly kind: 'paused'; readonly remainingMs: number; readonly spanSec: number }
  | { readonly kind: 'done' }
)

/** startedAt is moved forward by pauses, so elapsed is always now - startedAt. */
export type Stopwatch =
  | { readonly kind: 'idle' }
  | { readonly kind: 'running'; readonly startedAt: number }
  | { readonly kind: 'paused'; readonly elapsedMs: number }

export const MIN_TIMER_SEC = 15
export const MAX_TIMER_SEC = 3600

export const startTimer = (totalSec: number, now: number): Timer => ({ kind: 'running', totalSec, spanSec: totalSec, endsAt: now + totalSec * 1000 })

export const pauseTimer = (t: Timer, now: number): Timer =>
  t.kind === 'running' ? { kind: 'paused', totalSec: t.totalSec, spanSec: t.spanSec, remainingMs: Math.max(0, t.endsAt - now) } : t

export const resumeTimer = (t: Timer, now: number): Timer =>
  t.kind === 'paused' ? { kind: 'running', totalSec: t.totalSec, spanSec: t.spanSec, endsAt: now + t.remainingMs } : t

/** Whether -15/+15 fits: time must be left afterwards, and no more than the longest timer. */
export const canAdjustTimer = (t: Timer, deltaSec: number, now: number): boolean => {
  if (t.kind !== 'running' && t.kind !== 'paused') return false
  const leftMs = (t.kind === 'running' ? t.endsAt - now : t.remainingMs) + deltaSec * 1000
  return leftMs > 0 && leftMs <= MAX_TIMER_SEC * 1000
}

/** Adds to (or takes from) this run only; the length picked stays. Returns the same timer when it doesn't fit. */
export const adjustTimer = (t: Timer, deltaSec: number, now: number): Timer => {
  if (!canAdjustTimer(t, deltaSec, now)) return t
  if (t.kind === 'running') return { ...t, spanSec: t.spanSec + deltaSec, endsAt: t.endsAt + deltaSec * 1000 }
  if (t.kind === 'paused') return { ...t, spanSec: t.spanSec + deltaSec, remainingMs: t.remainingMs + deltaSec * 1000 }
  return t
}

/** 1 → 0 as the timer runs out. */
export const timerFraction = (t: Timer, now: number): number => {
  switch (t.kind) {
    case 'idle':
      return 1
    case 'running':
      return Math.min(1, Math.max(0, (t.endsAt - now) / 1000 / t.spanSec))
    case 'paused':
      return Math.min(1, t.remainingMs / 1000 / t.spanSec)
    case 'done':
      return 0
  }
}

/** Whole seconds left, capped at the total: a clock read just before the start must not show 1:01 of 1:00. */
export const timerRemainingSec = (t: Timer, now: number): number => {
  switch (t.kind) {
    case 'idle':
      return t.totalSec
    case 'running':
      return Math.min(t.spanSec, Math.max(0, Math.ceil((t.endsAt - now) / 1000)))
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

export const stopwatchMs = (s: Stopwatch, now: number): number => {
  switch (s.kind) {
    case 'idle':
      return 0
    case 'running':
      return Math.max(0, now - s.startedAt)
    case 'paused':
      return s.elapsedMs
  }
}

export const stopwatchSec = (s: Stopwatch, now: number): number => Math.floor(stopwatchMs(s, now) / 1000)

/** The part after the seconds: ".43". Cut off, not rounded, so it never runs ahead of the seconds. */
export const formatHundredths = (ms: number): string => `.${String(Math.floor((ms % 1000) / 10)).padStart(2, '0')}`
