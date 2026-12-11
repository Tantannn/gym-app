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
export type WeekStreak = { readonly current: number; readonly best: number; readonly status: StreakStatus }

const WEEK_MS = 7 * 24 * 3600 * 1000

/** Index of a Monday-start week; rounding absorbs the DST hour. */
const weekIndex = (d: Date) => Math.round(weekStart(d).getTime() / WEEK_MS)

/**
 * Weeks in a row with at least one workout. The current week still counts as "alive" while it
 * has none yet: the streak only breaks once a whole week passes empty.
 */
export const weekStreak = (workouts: readonly Workout[], now: Date): WeekStreak => {
  const weeks = [...new Set(workouts.map((w) => weekIndex(new Date(w.startedAt))))].sort((a, b) => a - b)
  let best = 0
  let run = 0
  for (let i = 0; i < weeks.length; i++) {
    run = i > 0 && weeks[i] === weeks[i - 1] + 1 ? run + 1 : 1
    best = Math.max(best, run)
  }
  const last = weeks.at(-1)
  const thisWeek = weekIndex(now)
  const alive = last !== undefined && thisWeek - last <= 1
  if (!alive) return { current: 0, best, status: 'none' }
  return { current: run, best, status: last === thisWeek ? 'lit' : 'atRisk' }
}

/** Weeks to show in the streak strip: back to the week of the first workout, at least `min`. */
export const weeksSinceFirst = (workouts: readonly Workout[], now: Date, min: number, max = 156): number => {
  if (workouts.length === 0) return min
  const first = Math.min(...workouts.map((w) => weekIndex(new Date(w.startedAt))))
  return Math.min(max, Math.max(min, weekIndex(now) - first + 1))
}

/**
 * Two short lines for a Monday-start week, day before month: "16–22" / "Nov", or across months
 * "30–6" / "Nov–Dec". `locale` only picks the month names.
 */
export const weekRangeLabel = (startTime: number, locale?: string): { readonly days: string; readonly months: string } => {
  const start = new Date(startTime)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  const month = (d: Date) => d.toLocaleDateString(locale, { month: 'short' })
  const sameMonth = start.getMonth() === end.getMonth()
  return {
    days: `${start.getDate()}–${end.getDate()}`,
    months: sameMonth ? month(start) : `${month(start)}–${month(end)}`,
  }
}

/** Workouts in the same Monday-start week as `now`. */
export const workoutsThisWeek = (workouts: readonly Workout[], now: Date): Workout[] => {
  const start = weekStart(now).getTime()
  return workouts.filter((w) => weekStart(new Date(w.startedAt)).getTime() === start)
}

/** Flame levels by streak length: it grows, then turns red, then blue-hot. */
export const FLAME_TIERS = [
  { tier: 'spark', minWeeks: 0, label: 'Spark' },
  { tier: 'blaze', minWeeks: 4, label: 'Blaze' },
  { tier: 'inferno', minWeeks: 12, label: 'Inferno' },
  { tier: 'blue', minWeeks: 26, label: 'Blue flame' },
] as const
export type FlameTier = (typeof FLAME_TIERS)[number]['tier']

export const flameTier = (weeks: number) => FLAME_TIERS.findLast((t) => weeks >= t.minWeeks) ?? FLAME_TIERS[0]
export const nextFlameTier = (weeks: number) => FLAME_TIERS.find((t) => t.minWeeks > weeks) ?? null
