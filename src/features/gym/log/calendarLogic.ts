import type { Workout } from '../types'
import { weekStart } from './progressLogic'

/** Local calendar day as `YYYY-MM-DD` (not UTC: a 23:30 workout belongs to that evening). */
export const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Workouts grouped by local day, each day's list oldest first. */
export const workoutsByDay = (workouts: readonly Workout[]): Map<string, Workout[]> => {
  const byDay = new Map<string, Workout[]>()
  for (const w of [...workouts].sort((a, b) => a.startedAt.localeCompare(b.startedAt))) {
    const k = dayKey(new Date(w.startedAt))
    byDay.set(k, [...(byDay.get(k) ?? []), w])
  }
  return byDay
}

/** lit: trained this week. atRisk: streak alive but this week still empty. none: no streak. */
export type StreakStatus = 'lit' | 'atRisk' | 'none'
export type WeekStreak = {
  readonly current: number
  readonly best: number
  readonly status: StreakStatus
  /** Freezes banked for the running streak. */
  readonly freezes: number
  /** Week indexes (see `weekIndex`) where a freeze covered a missed week. */
  readonly frozenWeeks: readonly number[]
}

const WEEK_MS = 7 * 24 * 3600 * 1000
export const FREEZE_EVERY_WEEKS = 8
export const MAX_FREEZES = 3

/** Index of a Monday-start week; rounding absorbs the DST hour. */
export const weekIndex = (d: Date) => Math.round(weekStart(d).getTime() / WEEK_MS)

const streakStatus = (run: number, trainedThisWeek: boolean): StreakStatus => {
  if (run === 0) return 'none'
  return trainedThisWeek ? 'lit' : 'atRisk'
}

/**
 * Weeks in a row with at least one workout. Every 8 trained weeks earn a freeze (max 3); a missed
 * week spends one and the streak holds (count unchanged). The current week never breaks it: it is
 * still open. Derived from history only, so nothing is stored.
 */
export const weekStreak = (workouts: readonly Workout[], now: Date): WeekStreak => {
  const trained = new Set(workouts.map((w) => weekIndex(new Date(w.startedAt))))
  const thisWeek = weekIndex(now)
  const first = Math.min(...trained)
  let run = 0
  let best = 0
  let freezes = 0
  let frozenWeeks: number[] = []
  for (let wk = first; wk <= thisWeek; wk++) {
    if (trained.has(wk)) {
      run++
      best = Math.max(best, run)
      if (run % FREEZE_EVERY_WEEKS === 0) freezes = Math.min(MAX_FREEZES, freezes + 1)
    } else if (wk === thisWeek) {
      break
    } else if (run > 0 && freezes > 0) {
      freezes--
      frozenWeeks.push(wk)
    } else {
      run = 0
      freezes = 0
      frozenWeeks = []
    }
  }
  const status = streakStatus(run, trained.has(thisWeek))
  return { current: run, best, status, freezes: run === 0 ? 0 : freezes, frozenWeeks }
}

/** Workouts in the same Monday-start week as `now`. */
export const workoutsThisWeek = (workouts: readonly Workout[], now: Date): Workout[] => {
  const start = weekStart(now).getTime()
  return workouts.filter((w) => weekStart(new Date(w.startedAt)).getTime() === start)
}

/** Flame levels by streak length: it grows, then turns red, then blue, purple and white-hot. */
export const FLAME_TIERS = [
  { tier: 'spark', minWeeks: 0, label: 'Spark' },
  { tier: 'blaze', minWeeks: 4, label: 'Blaze' },
  { tier: 'inferno', minWeeks: 12, label: 'Inferno' },
  { tier: 'blue', minWeeks: 26, label: 'Blue flame' },
  { tier: 'purple', minWeeks: 52, label: 'Purple flame' },
  { tier: 'white', minWeeks: 104, label: 'White-hot' },
] as const
export type FlameTier = (typeof FLAME_TIERS)[number]['tier']

export const flameTier = (weeks: number) => FLAME_TIERS.findLast((t) => weeks >= t.minWeeks) ?? FLAME_TIERS[0]
export const nextFlameTier = (weeks: number) => FLAME_TIERS.find((t) => t.minWeeks > weeks) ?? null
