import { useSyncExternalStore } from 'react'
import { getAlertPrefs } from '../alerts/alertPrefs'
import { clearRestEnd, nativeAlerts, scheduleRestEnd } from '../alerts/notifications'
import { isMidRound } from '../exercise-card/superset/supersetLogic'
import type { ActiveSession, WorkoutExercise, WorkoutSet } from '../types'
import { adjustRest, restSecAfter, setPosition, startRest, upNext, type Rest } from './sessionLogic'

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

// --- Quiet while the app is open ---
// The alarm is always scheduled (JS may not run once the app is in the background), then dropped just
// before the end if the app is on screen: RestBar's animation is the signal there. Leaving the app in
// that last moment schedules it again.
const QUIET_LEAD_MS = 1500
let quietTimer: ReturnType<typeof setTimeout> | undefined
let alarmDropped = false

const scheduleAlarm = (rest: Rest, upNextLabel: string | null) => {
  alarmDropped = false
  scheduleRestEnd({ exerciseName: rest.exerciseName, endsAt: rest.endsAt, upNext: upNextLabel ?? undefined }, getAlertPrefs().rest)
}

const REST_END_VIBRATION_MS = [200, 100, 200, 100, 200]
let vibrateTimer: ReturnType<typeof setTimeout> | undefined

const stopQuietTimer = () => {
  clearTimeout(quietTimer)
  clearTimeout(vibrateTimer)
  quietTimer = undefined
  vibrateTimer = undefined
}

const armQuietTimer = (endsAt: number) => {
  stopQuietTimer()
  quietTimer = setTimeout(() => {
    if (document.visibilityState !== 'visible') return
    alarmDropped = true
    clearRestEnd()
    // On the phone the workout notification vibrates natively; only the web build vibrates in-page.
    // iOS Safari has no vibrate, though the DOM types say it always exists.
    if (!nativeAlerts && getAlertPrefs().rest.vibrate) {
      vibrateTimer = setTimeout(() => 'vibrate' in navigator && navigator.vibrate(REST_END_VIBRATION_MS), Math.max(0, endsAt - Date.now()))
    }
  }, Math.max(0, endsAt - QUIET_LEAD_MS - Date.now()))
}

let listening = false
const listenForBackground = () => {
  if (listening) return
  listening = true
  // App-lifetime store, so the listener is never removed.
  document.addEventListener('visibilitychange', () => {
    const { rest, upNextLabel } = state
    if (document.visibilityState === 'hidden' && alarmDropped && rest && rest.endsAt > Date.now()) scheduleAlarm(rest, upNextLabel)
  })
}

// The Android alarm follows the timer: start/adjust reschedule it, skip/close removes it.
const runRest = (rest: Rest, upNextLabel: string | null) => {
  set({ ...state, rest, upNextLabel })
  listenForBackground()
  scheduleAlarm(rest, upNextLabel)
  armQuietTimer(rest.endsAt)
}

export const adjustRestBy = (deltaSec: number): void => {
  if (state.rest) runRest(adjustRest(state.rest, deltaSec), state.upNextLabel)
}

export const skipRest = (): void => {
  set({ ...state, rest: null, upNextLabel: null })
  stopQuietTimer()
  clearRestEnd()
}

const upNextLabelFor = (session: ActiveSession, exerciseId: string): string | null => {
  const next = upNext(session, exerciseId)
  return next ? `${next.exercise.name} · ${setPosition(next)}` : null
}

/**
 * After any change to the workout: a rest whose exercise was removed ends; otherwise its name and
 * the "up next" label follow renames, replacements and removals. The alarm is rescheduled only on change.
 */
export const syncRestWithSession = (session: ActiveSession): void => {
  const { rest, focusExerciseId } = state
  if (focusExerciseId && !session.exercises.some((e) => e.id === focusExerciseId)) set({ ...state, focusExerciseId: null })
  if (!rest) return
  const ex = session.exercises.find((e) => e.id === rest.exerciseId)
  if (!ex) return skipRest()
  const label = upNextLabelFor(session, ex.id)
  if (ex.name === rest.exerciseName && label === state.upNextLabel) return
  runRest({ ...rest, exerciseName: ex.name }, label)
}

export const focusExercise = (exerciseId: string): void => {
  if (state.focusExerciseId !== exerciseId) set({ ...state, focusExerciseId: exerciseId })
}

/** After ticking `set` of `ex`; `session` is the state with the tick applied. */
export const startRestAfterTick = (session: ActiveSession, ex: WorkoutExercise, set: WorkoutSet): void => {
  focusExercise(ex.id)
  // Superset: straight to the next exercise. A rest still running from the last round is over too.
  if (isMidRound(session.exercises, ex, set)) return skipRest()
  const seconds = restSecAfter(ex, set)
  if (seconds <= 0) return
  runRest(startRest(ex.id, ex.name, seconds), upNextLabelFor(session, ex.id))
}

/** Workout finished or discarded. */
export const resetRestTimer = (): void => {
  stopQuietTimer()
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
