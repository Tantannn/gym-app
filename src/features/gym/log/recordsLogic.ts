import { matchesExercise } from '../exercise/exerciseLogic'
import type { ExerciseRef, Workout, WorkoutSet } from '../types'
import { exerciseSeries, METRIC_INFO, type ExerciseMetric, type MetricKind } from './progressLogic'
import type { Track } from './trackLogic'

/** One workout's sets of this exercise (several entries of it in one workout are merged). */
export type ExerciseSession = {
  readonly workoutId: string
  readonly workoutName: string
  readonly startedAt: string
  readonly sets: readonly WorkoutSet[]
}

/** Workouts that logged this exercise, in the order given (callers pass newest-first). */
export const exerciseHistory = (workouts: readonly Workout[], ref: ExerciseRef): ExerciseSession[] =>
  workouts.flatMap((w) => {
    const sets = w.exercises.filter((e) => matchesExercise(e, ref)).flatMap((e) => e.sets)
    return sets.length ? [{ workoutId: w.id, workoutName: w.name, startedAt: w.startedAt, sets }] : []
  })

export type RecordName =
  | 'heaviestWeight'
  | 'bestE1rm'
  | 'bestSetVolume'
  | 'bestSessionVolume'
  | 'mostReps'
  | 'mostRepsSet'
  | 'mostRepsSession'
  | 'longestSet'
  | 'longestSession'
  | 'longestDistance'

/** Which records make sense depends on what the exercise tracks. Label: `progress.record.<name>`. */
const RECORDS_FOR = {
  weightReps: [
    { metric: 'topKg', name: 'heaviestWeight' },
    { metric: 'e1rmKg', name: 'bestE1rm' },
    { metric: 'setVolumeKg', name: 'bestSetVolume' },
    { metric: 'volumeKg', name: 'bestSessionVolume' },
    { metric: 'maxReps', name: 'mostReps' },
  ],
  reps: [
    { metric: 'maxReps', name: 'mostRepsSet' },
    { metric: 'totalReps', name: 'mostRepsSession' },
  ],
  duration: [
    { metric: 'longestSec', name: 'longestSet' },
    { metric: 'totalSec', name: 'longestSession' },
  ],
  distanceDuration: [
    { metric: 'distanceM', name: 'longestDistance' },
    { metric: 'totalSec', name: 'longestSession' },
  ],
} as const satisfies Record<Track, readonly { metric: ExerciseMetric; name: RecordName }[]>

export type PersonalRecord = {
  /** Shown as `progress.record.<name>`. */
  readonly name: RecordName
  readonly kind: MetricKind
  readonly value: number
  /** When it was first reached (epoch ms). */
  readonly time: number
}

/** All-time bests; records never reached (value 0) are left out. */
export const personalRecords = (workouts: readonly Workout[], ref: ExerciseRef, track: Track): PersonalRecord[] =>
  RECORDS_FOR[track].flatMap(({ metric, name }) => {
    const best = exerciseSeries(workouts, ref, metric).reduce<{ time: number; value: number } | null>(
      (top, p) => (!top || p.value > top.value ? p : top),
      null,
    )
    return best ? [{ name, kind: METRIC_INFO[metric].kind, value: best.value, time: best.time }] : []
  })
