import { useSyncExternalStore } from 'react'
import { getAlertPrefs } from '../alerts/alertPrefs'
import { clearRestEnd, scheduleRestEnd } from '../alerts/notifications'
import type { ActiveSession, WorkoutExercise } from '../types'
import { adjustRest, setPosition, startRest, upNext, type Rest } from './sessionLogic'

// Running rest + the exercise being worked on. A store, not component state: it outlives the
// minimized workout screen and feeds the system notification. Memory only: an app restart drops it.
type RestTimerState = {
  readonly rest: Rest | null
  /** What the rest-over alert announces, e.g. "Squat (Barbell) · Set 2/3". */
  readonly upNextLabel: string | null
  readonly focusExerciseId: string | null
}

const IDLE: RestTimerState = { rest: null, upNextLabel: null, focusExerciseId: null }
let state = IDLE
const listeners = new Set<() => void>()

const set = (next: RestTimerState) => {
  state = next
  listeners.forEach((l) => l())
}

// The Android alarm follows the timer: start/adjust reschedule it, skip/close removes it.
const runRest = (rest: Rest, upNextLabel: string | null) => {
  set({ ...state, rest, upNextLabel })
  scheduleRestEnd({ exerciseName: rest.exerciseName, endsAt: rest.endsAt, upNext: upNextLabel ?? undefined }, getAlertPrefs())
}

export const adjustRestBy = (deltaSec: number): void => {
  if (state.rest) runRest(adjustRest(state.rest, deltaSec), state.upNextLabel)
}

export const skipRest = (): void => {
  set({ ...state, rest: null, upNextLabel: null })
  clearRestEnd()
}

export const focusExercise = (exerciseId: string): void => {
  if (state.focusExerciseId !== exerciseId) set({ ...state, focusExerciseId: exerciseId })
}

/** After ticking a set of `ex`; `session` is the state with the tick applied. */
export const startRestAfterTick = (session: ActiveSession, ex: WorkoutExercise): void => {
  focusExercise(ex.id)
  if (ex.restSec <= 0) return
  const next = upNext(session, ex.id)
  runRest(startRest(ex.name, ex.restSec), next ? `${next.exercise.name} · ${setPosition(next)}` : null)
}

/** Workout finished or discarded. */
export const resetRestTimer = (): void => {
  clearRestEnd()
  set(IDLE)
}

export const getRestTimer = (): RestTimerState => state

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useRestTimer = (): RestTimerState => useSyncExternalStore(subscribe, () => state)
