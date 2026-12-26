import { MAX_DURATION_SEC } from '../log/trackLogic'
import type { ActiveSession } from '../types'

// Stopwatch for timed sets (plank, dead hang). Only the start time is stored, in the session, so the
// count survives minimizing the workout, a locked phone and an app restart. One set runs at a time.

/** Seconds since `startedAt` (epoch ms). */
export const setTimerSec = (startedAt: number, now: number): number =>
  Math.min(MAX_DURATION_SEC, Math.max(0, Math.floor((now - startedAt) / 1000)))

/** Drops the key instead of writing undefined: Firestore rejects undefined fields. */
export const withoutSetTimer = (s: ActiveSession): Omit<ActiveSession, 'setTimer'> => {
  const copy = { ...s }
  delete copy.setTimer
  return copy
}

/** Writes the counted time into the set and clears the timer; no-op unless `setId` is the set being timed. */
export const stopSetTimer = (s: ActiveSession, setId: string, now = Date.now()): ActiveSession => {
  if (s.setTimer?.setId !== setId) return s
  const durationSec = setTimerSec(s.setTimer.startedAt, now)
  return {
    ...withoutSetTimer(s),
    exercises: s.exercises.map((e) => ({ ...e, sets: e.sets.map((set) => (set.id === setId ? { ...set, durationSec } : set)) })),
  }
}

/** Starts timing `setId`; a set already being timed is stopped and keeps its time. */
export const startSetTimer = (s: ActiveSession, setId: string, now = Date.now()): ActiveSession => ({
  ...(s.setTimer ? stopSetTimer(s, s.setTimer.setId, now) : s),
  setTimer: { setId, startedAt: now },
})
