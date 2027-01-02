import { useSyncExternalStore } from 'react'
import { playAlarm } from '../../alerts/alarm/playAlarm'
import { getAlertPrefs, subscribeAlertPrefs } from '../../alerts/alertPrefs'
import { clearTimerEnd, ensureNotificationPermission, scheduleTimerEnd } from '../../alerts/notifications'
import { adjustTimer, pauseStopwatch, pauseTimer, resumeTimer, runStopwatch, startTimer, type Stopwatch, type Timer } from './clockLogic'

// A store, not component state: both keep running with the sheet closed or the workout minimized.
// Memory only, like the rest timer: an app restart drops them.
type ClockState = { readonly timer: Timer; readonly stopwatch: Stopwatch }

const IDLE: ClockState = { timer: { kind: 'idle', totalSec: 60 }, stopwatch: { kind: 'idle' } }
const TIMER_END_VIBRATION_MS = [300, 150, 300, 150, 300]
/** Later than this (the app was frozen) the system notification has already rung. */
const LATE_MS = 3_000

let state = IDLE
const listeners = new Set<() => void>()

const set = (patch: Partial<ClockState>) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

let endTimer: ReturnType<typeof setTimeout> | undefined
/** True when a system notification rings at the end; otherwise (web, no permission) the page has to. */
let systemRings = false

const onTimerEnd = (endsAt: number) => {
  set({ timer: { kind: 'done', totalSec: state.timer.totalSec } })
  if (Date.now() - endsAt > LATE_MS) return
  const { soundOn, sound, vibrate } = getAlertPrefs().timer
  if (soundOn && !systemRings) playAlarm(sound)
  if (vibrate && 'vibrate' in navigator) navigator.vibrate(TIMER_END_VIBRATION_MS)
}

/** The only way the timer changes: the end callback and the Android alarm always follow it. */
const applyTimer = (timer: Timer) => {
  clearTimeout(endTimer)
  set({ timer })
  if (timer.kind !== 'running') return clearTimerEnd()
  const { endsAt } = timer
  endTimer = setTimeout(() => onTimerEnd(endsAt), Math.max(0, endsAt - Date.now()))
  scheduleTimerEnd(endsAt, getAlertPrefs().timer)
}

// The Android alarm is scheduled with its sound: a sound changed mid-run needs a new one.
// App-lifetime store, so the listener is never removed.
subscribeAlertPrefs(() => {
  if (state.timer.kind === 'running') scheduleTimerEnd(state.timer.endsAt, getAlertPrefs().timer)
})

export const setTimerLength = (totalSec: number): void => applyTimer({ kind: 'idle', totalSec })

export const beginTimer = (): void => {
  void ensureNotificationPermission().then((granted) => {
    systemRings = granted
  })
  applyTimer(startTimer(state.timer.totalSec, Date.now()))
}

export const toggleTimerPause = (): void => {
  const now = Date.now()
  applyTimer(state.timer.kind === 'paused' ? resumeTimer(state.timer, now) : pauseTimer(state.timer, now))
}

export const adjustTimerBy = (deltaSec: number): void => {
  const next = adjustTimer(state.timer, deltaSec, Date.now())
  if (next !== state.timer) applyTimer(next)
}

export const resetTimer = (): void => applyTimer({ kind: 'idle', totalSec: state.timer.totalSec })

export const toggleStopwatch = (): void => {
  const now = Date.now()
  set({ stopwatch: state.stopwatch.kind === 'running' ? pauseStopwatch(state.stopwatch, now) : runStopwatch(state.stopwatch, now) })
}

export const resetStopwatch = (): void => set({ stopwatch: { kind: 'idle' } })

/** Workout finished or discarded. */
export const resetClock = (): void => {
  resetTimer()
  resetStopwatch()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useClock = (): ClockState => useSyncExternalStore(subscribe, () => state)
