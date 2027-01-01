import { t } from '@/core/i18n'
import { newId } from '@/core/newId'
import { matchesExercise } from '../exercise/exerciseLogic'
import { workoutVolume } from '../log/progressLogic'
import { nextInSuperset } from '../exercise-card/superset/supersetLogic'
import { withoutSetTimer } from './setTimerLogic'
import { reorderById, type ExercisePick } from '../routines/routineLogic'
import {
  DEFAULT_REST_SEC,
  MAX_REST_SEC,
  MAX_WORKOUT_SEC,
  isWarmup,
  workingSets,
  type ActiveSession,
  type ExerciseRef,
  type Routine,
  type RoutineDay,
  type Workout,
  type WorkoutExercise,
  type WorkoutSet,
} from '../types'

type NewId = () => string
const defaultId: NewId = newId

const emptySet = (newId: NewId): WorkoutSet => ({
  id: newId(),
  weightKg: null,
  reps: null,
  durationSec: null,
  distanceM: null,
  kind: 'normal',
  rir: null,
  isDone: false,
})

export type SessionSource = { readonly routine: Routine; readonly day: RoutineDay }

/** Sets are prefilled from the day's per-set targets. */
export const startSession = (source: SessionSource | null, now = new Date(), newId = defaultId): ActiveSession => ({
  id: newId(),
  name: source ? `${source.routine.name} · ${source.day.name}` : t('routines.names.defaultWorkout'),
  routineId: source?.routine.id ?? null,
  dayId: source?.day.id ?? null,
  startedAt: now.toISOString(),
  pausedAt: null,
  pausedSec: 0,
  exercises: (source?.day.exercises ?? []).map((e) => ({
    id: newId(),
    exerciseId: e.exerciseId,
    name: e.name,
    restSec: e.restSec,
    ...(e.supersetId !== undefined && { supersetId: e.supersetId }),
    sets: e.sets.map((s) => ({ ...emptySet(newId), weightKg: s.kg, reps: s.reps, durationSec: s.durationSec, distanceM: s.distanceM, kind: s.kind })),
  })),
})

const mapExercise = <S extends ActiveSession>(s: S, exId: string, fn: (e: WorkoutExercise) => WorkoutExercise): S => ({
  ...s,
  exercises: s.exercises.map((e) => (e.id === exId ? fn(e) : e)),
})

export const addExercises = <S extends ActiveSession>(s: S, picks: readonly ExercisePick[], restSec = DEFAULT_REST_SEC, newId = defaultId): S => ({
  ...s,
  exercises: [
    ...s.exercises,
    ...picks.map((p) => ({
      id: newId(),
      exerciseId: p.exerciseId,
      name: p.name,
      restSec,
      sets: [emptySet(newId)],
    })),
  ],
})

export const removeExercise = <S extends ActiveSession>(s: S, exId: string): S => ({
  ...s,
  exercises: s.exercises.filter((e) => e.id !== exId),
})

/** Swap the exercise but keep its sets (ticked ones included). PREVIOUS follows the new exerciseId. */
export const replaceSessionExercise = <S extends ActiveSession>(s: S, exId: string, pick: ExercisePick): S =>
  mapExercise(s, exId, (e) => ({ ...e, exerciseId: pick.exerciseId, name: pick.name }))

/** Drag-and-drop drop: move exercise `activeId` to where `overId` sits. */
export const reorderSessionExercises = <S extends ActiveSession>(s: S, activeId: string, overId: string): S => ({
  ...s,
  exercises: reorderById(s.exercises, activeId, overId),
})

export const setRestSec = <S extends ActiveSession>(s: S, exId: string, restSec: number): S =>
  mapExercise(s, exId, (e) => ({ ...e, restSec: Math.min(MAX_REST_SEC, Math.max(0, Math.round(restSec))) }))

/** New set copies the previous set's weight/reps — the common case is repeating it. */
export const addSet = <S extends ActiveSession>(s: S, exId: string, newId = defaultId): S =>
  mapExercise(s, exId, (e) => {
    const prev = e.sets.at(-1)
    return { ...e, sets: [...e.sets, {
            ...emptySet(newId),
            weightKg: prev?.weightKg ?? null,
            reps: prev?.reps ?? null,
            durationSec: prev?.durationSec ?? null,
            distanceM: prev?.distanceM ?? null,
          }] }
  })

export const updateSet = <S extends ActiveSession>(
  s: S,
  exId: string,
  setId: string,
  patch: Partial<Omit<WorkoutSet, 'id'>>,
): S =>
  mapExercise(s, exId, (e) => ({ ...e, sets: e.sets.map((set) => (set.id === setId ? { ...set, ...patch } : set)) }))

export const removeSet = <S extends ActiveSession>(s: S, exId: string, setId: string): S =>
  mapExercise(s, exId, (e) => ({ ...e, sets: e.sets.filter((set) => set.id !== setId) }))

/** Puts a removed set back at its old position (clamped if sets were removed since). */
export const insertSet = <S extends ActiveSession>(s: S, exId: string, index: number, set: WorkoutSet): S =>
  mapExercise(s, exId, (e) =>
    e.sets.some((x) => x.id === set.id) ? e : { ...e, sets: e.sets.toSpliced(Math.min(index, e.sets.length), 0, set) },
  )

export const countUndoneSets = (s: ActiveSession): number =>
  s.exercises.reduce((n, e) => n + e.sets.filter((set) => !set.isDone).length, 0)

/**
 * Editing a finished workout: sets with no values at all and exercises left empty are dropped;
 * everything kept counts as done (a saved workout only holds done sets).
 */
export const cleanEditedWorkout = (w: Workout): Workout => ({
  ...w,
  exercises: w.exercises
    .map((e) => ({
      ...e,
      sets: e.sets
        .filter((set) => [set.weightKg, set.reps, set.durationSec, set.distanceM].some((v) => v !== null))
        .map((set) => ({ ...set, isDone: true })),
    }))
    .filter((e) => e.sets.length > 0),
})

/** Edited total time; the finish time follows so the two never disagree. Clamped to 0..MAX_WORKOUT_SEC. */
export const withDuration = (w: Workout, durationSec: number): Workout => {
  const sec = Math.min(MAX_WORKOUT_SEC, Math.max(0, Math.round(durationSec)))
  return { ...w, durationSec: sec, finishedAt: new Date(Date.parse(w.startedAt) + sec * 1000).toISOString() }
}

// --- Workout clock ---

/** Seconds trained so far: wall time since start minus paused time; a paused clock stands still. */
export const elapsedSec = (s: ActiveSession, nowMs: number): number => {
  const endMs = s.pausedAt === null ? nowMs : Date.parse(s.pausedAt)
  return Math.max(0, Math.floor((endMs - Date.parse(s.startedAt)) / 1000) - s.pausedSec)
}

export const pauseSession = (s: ActiveSession, now = new Date()): ActiveSession =>
  s.pausedAt === null ? { ...s, pausedAt: now.toISOString() } : s

export const resumeSession = (s: ActiveSession, now = new Date()): ActiveSession => {
  if (s.pausedAt === null) return s
  const pausedFor = Math.max(0, Math.round((now.getTime() - Date.parse(s.pausedAt)) / 1000))
  return { ...s, pausedAt: null, pausedSec: s.pausedSec + pausedFor }
}

/** Keeps only done sets; exercises with none are dropped. Paused time doesn't count. */
export const finishSession = (s: ActiveSession, now = new Date()): Workout => ({
  ...withoutSetTimer(s),
  exercises: s.exercises
    .map((e) => ({ ...e, sets: e.sets.filter((set) => set.isDone) }))
    .filter((e) => e.sets.length > 0),
  pausedAt: null,
  finishedAt: now.toISOString(),
  durationSec: elapsedSec(s, now.getTime()),
})

/** Sets from the most recent workout that included this exercise. Workouts must be newest-first. */
export const lastPerformance = (workouts: readonly Workout[], ref: ExerciseRef): WorkoutSet[] | null => {
  for (const w of workouts) {
    const match = w.exercises.find((e) => matchesExercise(e, ref))
    if (match) return match.sets
  }
  return null
}

/**
 * The matching set last time, else null. Warm-ups match warm-ups and working sets
 * (normal, failure, drop) match working sets, so adding a warm-up doesn't shift every PREVIOUS by one.
 */
export const previousSet = (
  lastSets: readonly WorkoutSet[] | null,
  sets: readonly WorkoutSet[],
  index: number,
): WorkoutSet | null => {
  const target = sets[index]
  if (!lastSets || !target) return null
  const group = isWarmup(target)
  const ordinal = sets.slice(0, index).filter((s) => isWarmup(s) === group).length
  const set = lastSets.filter((s) => isWarmup(s) === group)[ordinal]
  return set ?? null
}

// --- Rest timer: deadline-based so it survives backgrounding ---

/** totalSec is the full length (incl. adjustments), for the progress bar. */
export type Rest = {
  readonly exerciseId: string
  readonly exerciseName: string
  readonly endsAt: number
  readonly totalSec: number
}

/** Warm-ups need less recovery: half the exercise's rest. */
export const restSecAfter = (ex: Pick<WorkoutExercise, 'restSec'>, set: Pick<WorkoutSet, 'kind'>): number =>
  isWarmup(set) ? Math.round(ex.restSec / 2) : ex.restSec

export const startRest = (exerciseId: string, exerciseName: string, seconds: number, now = Date.now()): Rest => ({
  exerciseId,
  exerciseName,
  endsAt: now + seconds * 1000,
  totalSec: seconds,
})

/**
 * Shift the deadline; never earlier than now. Once the rest is over it counts from now: +15s is 15s more,
 * not 15s minus the time since it ended. Running: the total moves by the amount applied. Over: a fresh total.
 */
export const adjustRest = (rest: Rest, deltaSec: number, now = Date.now()): Rest => {
  const over = rest.endsAt <= now
  const endsAt = Math.max(now, (over ? now : rest.endsAt) + deltaSec * 1000)
  const totalSec = over ? (endsAt - now) / 1000 : Math.max(0, rest.totalSec + (endsAt - rest.endsAt) / 1000)
  return { ...rest, endsAt, totalSec }
}

/** Capped at the total: a clock read slightly before the rest started must not show 5:01 for a 5:00 rest. */
export const restRemainingSec = (rest: Rest, now: number): number =>
  Math.min(Math.ceil(rest.totalSec), Math.max(0, Math.ceil((rest.endsAt - now) / 1000)))

/** 1 → 0 as the rest runs out. */
export const restFraction = (rest: Rest, now: number): number =>
  rest.totalSec <= 0 ? 0 : Math.min(1, Math.max(0, (rest.endsAt - now) / 1000 / rest.totalSec))

export const formatSet = (set: WorkoutSet): string => `${set.weightKg ?? 0}kg × ${set.reps ?? 0}`

export const formatDuration = (sec: number): string => {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`
}

/** Live header numbers: only ticked working sets count (warm-ups never do). */
export const sessionStats = (s: Pick<ActiveSession, 'exercises'>): { volumeKg: number; doneSets: number } => {
  const done = s.exercises.map((e) => ({ ...e, sets: workingSets(e.sets).filter((set) => set.isDone) }))
  return {
    volumeKg: Math.round(workoutVolume({ exercises: done })),
    doneSets: done.reduce((n, e) => n + e.sets.length, 0),
  }
}

/** "45s", "31min", "1h 5min" — coarse, for summaries (the live timer uses formatDuration). */
export const formatWorkoutTime = (sec: number): string => {
  if (sec < 60) return `${sec}s`
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  return h > 0 ? `${h}h ${m}min` : `${m}min`
}

/** Number input text -> clamped value; empty or invalid -> null. */
export const parseBoundedNumber = (value: string, max: number, integer: boolean): number | null => {
  if (value.trim() === '') return null
  const n = Number(value)
  if (!Number.isFinite(n)) return null
  const clamped = Math.min(max, Math.max(0, n))
  return integer ? Math.round(clamped) : clamped
}

// --- What to do next (rest alert text, workout notification) ---

export type UpNext = { readonly exercise: WorkoutExercise; readonly set: WorkoutSet; readonly setIndex: number }

const firstUndone = (exercise: WorkoutExercise): UpNext | null => {
  const setIndex = exercise.sets.findIndex((s) => !s.isDone)
  const set = exercise.sets[setIndex]
  return set ? { exercise, set, setIndex } : null
}

/** Next set of the exercise being worked on (in a superset, exercises take turns), else of the first exercise (in order) that has one. */
export const upNext = (s: ActiveSession, focusExerciseId: string | null): UpNext | null => {
  const nextFor = (e: WorkoutExercise) => nextInSuperset(s.exercises, e.id) ?? firstUndone(e)
  const focused = s.exercises.find((e) => e.id === focusExerciseId)
  const inFocus = focused && nextFor(focused)
  if (inFocus) return inFocus
  for (const e of s.exercises) {
    const next = nextFor(e)
    if (next) return next
  }
  return null
}

export type SetPositionParts = { readonly label: 'Set' | 'Warm-up'; readonly n: number; readonly of: number }

/** Warm-ups and working sets counted apart: the first working set after two warm-ups is "Set 1/3", not 3/5. */
export const setPositionParts = ({ exercise, set, setIndex }: UpNext): SetPositionParts => {
  const sameGroup = (s: WorkoutSet) => isWarmup(s) === isWarmup(set)
  const same = exercise.sets.filter(sameGroup)
  const n = exercise.sets.slice(0, setIndex).filter(sameGroup).length + 1
  return { label: isWarmup(set) ? 'Warm-up' : 'Set', n, of: same.length }
}

/** "Set 2/3" or "Warm-up 1/2" */
export const setPosition = (next: UpNext): string => {
  const { label, n, of } = setPositionParts(next)
  return label === 'Warm-up' ? t('routines.position.warmup', { n, of }) : t('routines.position.set', { n, of })
}
