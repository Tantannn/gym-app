import { normalizeExerciseName } from '../../exercise/exerciseLogic'
import { workingSets, type Workout } from '../../types'
import { prSetIdsIn } from '../../log/prLogic'
import { workoutVolume } from '../../log/progressLogic'

/** Local calendar month as "YYYY-MM": the URL form of the report page. */
export type MonthKey = string

export const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

export const monthKey = (d: Date): MonthKey => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

/** Local midnight on the 1st of the month. */
export const monthStart = (key: MonthKey): Date => {
  // MonthKey is 'YYYY-MM' (MONTH_KEY_PATTERN), so fixed slices always exist.
  return new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, 1)
}

export const shiftMonth = (key: MonthKey, by: number): MonthKey => {
  const s = monthStart(key)
  return monthKey(new Date(s.getFullYear(), s.getMonth() + by, 1))
}

/** "November 2026"; `locale` = the app language (undefined = the device's). */
export const monthLabel = (key: MonthKey, locale?: string): string =>
  monthStart(key).toLocaleDateString(locale, { month: 'long', year: 'numeric' })

export const workoutsInMonth = (workouts: readonly Workout[], key: MonthKey): Workout[] =>
  workouts.filter((w) => monthKey(new Date(w.startedAt)) === key)

export type MonthTotals = {
  readonly workouts: number
  readonly activeDays: number
  readonly sets: number
  readonly volumeKg: number
  readonly prs: number
}

export type TopExercise = { readonly name: string; readonly sets: number }

export type MonthReport = {
  readonly key: MonthKey
  readonly totals: MonthTotals
  readonly previous: MonthTotals
  /** Most sets first, at most TOP_EXERCISES. */
  readonly topExercises: readonly TopExercise[]
}

export const TOP_EXERCISES = 3

export const doneSets = (w: Workout) => w.exercises.reduce((n, e) => n + workingSets(e.sets).filter((s) => s.isDone).length, 0)

/** `all` is the whole history: PRs are judged against every earlier workout, not just this month's. */
const monthTotals = (all: readonly Workout[], month: readonly Workout[]): MonthTotals => ({
  workouts: month.length,
  activeDays: new Set(month.map((w) => new Date(w.startedAt).toDateString())).size,
  sets: month.reduce((n, w) => n + doneSets(w), 0),
  volumeKg: Math.round(month.reduce((n, w) => n + workoutVolume(w), 0)),
  prs: month.reduce((n, w) => n + prSetIdsIn(all, w).size, 0),
})

/** Most done sets first. */
export const topExercises = (workouts: readonly Workout[], limit = TOP_EXERCISES): TopExercise[] => {
  const byName = new Map<string, TopExercise>()
  for (const w of workouts)
    for (const e of w.exercises) {
      const key = normalizeExerciseName(e.name)
      const sets = workingSets(e.sets).filter((s) => s.isDone).length
      byName.set(key, { name: byName.get(key)?.name ?? e.name.trim(), sets: (byName.get(key)?.sets ?? 0) + sets })
    }
  return [...byName.values()]
    .filter((t) => t.sets > 0)
    .sort((a, b) => b.sets - a.sets || a.name.localeCompare(b.name))
    .slice(0, limit)
}

export const monthReport = (workouts: readonly Workout[], key: MonthKey): MonthReport => {
  const month = workoutsInMonth(workouts, key)
  return {
    key,
    totals: monthTotals(workouts, month),
    previous: monthTotals(workouts, workoutsInMonth(workouts, shiftMonth(key, -1))),
    topExercises: topExercises(month),
  }
}

/** Change against last month, rounded: +3, -12, 0. null when last month had nothing to compare. */
export const changeVs = (now: number, before: number): number | null => (before === 0 ? null : now - before)
