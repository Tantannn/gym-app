import { matchesExercise, normalizeExerciseName } from '../exercise/exerciseLogic'
import type { SetValues, Track } from './trackLogic'
import { workingSets, type ExerciseRef, type Workout } from '../types'

export type ExerciseOption = ExerciseRef & { readonly key: string }

/**
 * Distinct exercises across history, sorted by name. Keyed by exerciseId; name-only (legacy)
 * entries are folded into an id entry with the same name.
 */
export const exerciseOptions = (workouts: readonly Workout[]): ExerciseOption[] => {
  const byKey = new Map<string, ExerciseOption>()
  for (const w of workouts)
    for (const e of w.exercises) {
      const key = e.exerciseId ?? `name:${normalizeExerciseName(e.name)}`
      if (!byKey.has(key)) byKey.set(key, { key, exerciseId: e.exerciseId, name: e.name.trim() })
    }
  const withId = new Set([...byKey.values()].filter((o) => o.exerciseId).map((o) => normalizeExerciseName(o.name)))
  return [...byKey.values()]
    .filter((o) => o.exerciseId || !withId.has(normalizeExerciseName(o.name)))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Epley one-rep-max estimate; a single rep is the lift itself. */
export const estimate1rm = (kg: number, reps: number): number =>
  reps <= 1 ? kg : Math.round(kg * (1 + reps / 30) * 10) / 10

// --- Per exercise: which numbers can be charted depends on what the exercise tracks ---

export type ExerciseMetric =
  | 'topKg'
  | 'e1rmKg'
  | 'volumeKg'
  | 'setVolumeKg'
  | 'maxReps'
  | 'totalReps'
  | 'longestSec'
  | 'totalSec'
  | 'distanceM'

/** How a metric's value is displayed: kg, a plain count, seconds or metres. */
export type MetricKind = 'weight' | 'count' | 'time' | 'distance'

export const METRIC_INFO = {
  topKg: { label: 'Top set', kind: 'weight' },
  e1rmKg: { label: 'Est. 1RM', kind: 'weight' },
  volumeKg: { label: 'Volume', kind: 'weight' },
  setVolumeKg: { label: 'Best set', kind: 'weight' },
  maxReps: { label: 'Max reps', kind: 'count' },
  totalReps: { label: 'Total reps', kind: 'count' },
  longestSec: { label: 'Longest', kind: 'time' },
  totalSec: { label: 'Total time', kind: 'time' },
  distanceM: { label: 'Distance', kind: 'distance' },
} as const satisfies Record<ExerciseMetric, { label: string; kind: MetricKind }>

export const METRICS_FOR = {
  weightReps: ['topKg', 'e1rmKg', 'volumeKg'],
  reps: ['maxReps', 'totalReps'],
  duration: ['longestSec', 'totalSec'],
  distanceDuration: ['distanceM', 'totalSec'],
} as const satisfies Record<Track, readonly ExerciseMetric[]>

const sum = (ns: readonly number[]) => ns.reduce((a, b) => a + b, 0)
const max = (ns: readonly number[]) => (ns.length ? Math.max(...ns) : 0)

const metricValue = (metric: ExerciseMetric, sets: readonly SetValues[]): number => {
  switch (metric) {
    case 'topKg':
      return max(sets.map((s) => s.weightKg ?? 0))
    case 'e1rmKg':
      return max(sets.map((s) => estimate1rm(s.weightKg ?? 0, s.reps ?? 0)))
    case 'volumeKg':
      return Math.round(sum(sets.map((s) => (s.weightKg ?? 0) * (s.reps ?? 0))))
    case 'setVolumeKg':
      return max(sets.map((s) => (s.weightKg ?? 0) * (s.reps ?? 0)))
    case 'maxReps':
      return max(sets.map((s) => s.reps ?? 0))
    case 'totalReps':
      return sum(sets.map((s) => s.reps ?? 0))
    case 'longestSec':
      return max(sets.map((s) => s.durationSec ?? 0))
    case 'totalSec':
      return sum(sets.map((s) => s.durationSec ?? 0))
    case 'distanceM':
      return sum(sets.map((s) => s.distanceM ?? 0))
  }
}

export type SeriesPoint = { readonly time: number; readonly value: number }

/** One point per workout that logged this exercise, oldest first; zero values are skipped. */
export const exerciseSeries = (
  workouts: readonly Workout[],
  ref: ExerciseRef,
  metric: ExerciseMetric,
): SeriesPoint[] =>
  workouts
    .flatMap((w) => {
      const sets = w.exercises.filter((e) => matchesExercise(e, ref)).flatMap((e) => workingSets(e.sets))
      const value = sets.length ? metricValue(metric, sets) : 0
      return value > 0 ? [{ time: Date.parse(w.startedAt), value }] : []
    })
    .sort((a, b) => a.time - b.time)

// --- Overall: totals per local week (Monday start) ---

export type WeekTotals = {
  readonly time: number
  readonly workouts: number
  readonly volumeKg: number
  readonly durationSec: number
}

export const weekStart = (d: Date): Date => {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7))
  return s
}

/** Sum of kg × reps over working sets (callers decide whether undone sets count). */
export const workoutVolume = (w: Pick<Workout, 'exercises'>) =>
  sum(w.exercises.flatMap((e) => workingSets(e.sets).map((s) => (s.weightKg ?? 0) * (s.reps ?? 0))))

/** The last `weeks` weeks ending with the current one, oldest first; empty weeks included. */
export const weeklyTotals = (workouts: readonly Workout[], now: Date, weeks = 12): WeekTotals[] => {
  const current = weekStart(now)
  const starts = Array.from({ length: weeks }, (_, i) => {
    const d = new Date(current)
    d.setDate(d.getDate() - (weeks - 1 - i) * 7)
    return d.getTime()
  })
  const totals = starts.map((time) => ({ time, workouts: 0, volumeKg: 0, durationSec: 0 }))
  for (const w of workouts) {
    const i = starts.indexOf(weekStart(new Date(w.startedAt)).getTime())
    if (i === -1) continue
    const t = totals[i]
    if (!t) continue
    t.workouts += 1
    t.volumeKg += Math.round(workoutVolume(w))
    t.durationSec += w.durationSec
  }
  return totals
}

// --- One routine day: a point per workout started from it ---

export type DayMetric = 'volume' | 'reps' | 'duration'

export const DAY_METRIC_INFO = {
  volume: { label: 'Volume', kind: 'weight' },
  reps: { label: 'Reps', kind: 'count' },
  duration: { label: 'Duration', kind: 'time' },
} as const satisfies Record<DayMetric, { readonly label: string; readonly kind: MetricKind }>

export const DAY_METRICS = Object.keys(DAY_METRIC_INFO) as DayMetric[]

const dayMetricValue = (metric: DayMetric, w: Workout): number => {
  switch (metric) {
    case 'volume':
      return workoutVolume(w)
    case 'reps':
      return sum(w.exercises.flatMap((e) => workingSets(e.sets).map((s) => s.reps ?? 0)))
    case 'duration':
      return w.durationSec
  }
}

/** Workouts started from this routine day, oldest first; zero values are skipped. */
export const daySeries = (
  workouts: readonly Workout[],
  routineId: string,
  dayId: string,
  metric: DayMetric,
): SeriesPoint[] =>
  workouts
    .filter((w) => w.routineId === routineId && w.dayId === dayId)
    .flatMap((w) => {
      const value = dayMetricValue(metric, w)
      return value > 0 ? [{ time: Date.parse(w.startedAt), value }] : []
    })
    .sort((a, b) => a.time - b.time)
