import { t } from '@/core/i18n'
import { newId } from '@/core/newId'
import { findLibraryExercise, legacyExerciseId, matchesExercise } from '../exercise/exerciseLogic'
import {
  DEFAULT_REST_SEC,
  MAX_SETS,
  type ExerciseRef,
  type LegacyTemplate,
  type Routine,
  type RoutineDay,
  type RoutineExercise,
  type RoutineSet,
  type WorkoutExercise,
} from '../types'

type NewId = () => string
const defaultId: NewId = newId

export type ExercisePick = { readonly exerciseId: string; readonly name: string }

const EMPTY_SET: RoutineSet = { kg: null, reps: null, durationSec: null, distanceM: null, kind: 'normal' }

/** Moves item at `index` by `delta`; out-of-range moves return the same array. */
export const moveItem = <T,>(items: readonly T[], index: number, delta: number): T[] => {
  const to = index + delta
  if (index < 0 || index >= items.length || to < 0 || to >= items.length) return [...items]
  const next = [...items]
  const [item] = next.splice(index, 1)
  if (item === undefined) return next
  next.splice(to, 0, item)
  return next
}

/** Moves the item with `activeId` to where `overId` sits (drag-and-drop drop). */
export const reorderById = <T extends { readonly id: string },>(items: readonly T[], activeId: string, overId: string): T[] => {
  const from = items.findIndex((i) => i.id === activeId)
  const to = items.findIndex((i) => i.id === overId)
  if (from < 0 || to < 0) return [...items]
  return moveItem(items, from, to - from)
}

// --- Routine order ---

const orderKey = (r: Routine) => r.sortOrder ?? Date.parse(r.createdAt)

/** Display order. New routines get sortOrder = now, so they land after reordered ones (small indexes). */
export const sortRoutines = (routines: readonly Routine[]): Routine[] =>
  [...routines].sort((a, b) => orderKey(a) - orderKey(b))

// --- Days ---

export const newDay = (name: string, newId = defaultId): RoutineDay => ({ id: newId(), name, exercises: [] })

export const nextDayName = (days: readonly RoutineDay[]) => t('routines.names.dayN', { n: days.length + 1 })

/** A copy with fresh ids (day and exercises), so editing one never touches the other. */
export const copyDay = (day: RoutineDay, name: string, newId = defaultId): RoutineDay => ({
  id: newId(),
  name,
  // Never write note: undefined; Firestore rejects undefined fields.
  ...(day.note !== undefined && { note: day.note }),
  exercises: day.exercises.map((e) => ({ ...e, id: newId(), sets: e.sets.map((s) => ({ ...s })) })),
})

/** Every day copied with fresh ids, names kept: the days of a duplicated routine. */
export const copyDays = (days: readonly RoutineDay[], newId = defaultId): RoutineDay[] => days.map((d) => copyDay(d, d.name, newId))

/** Days with a copy of `dayId` right after it, named "<name> (copy)". Null when the day is gone. */
export const duplicateDay = (days: readonly RoutineDay[], dayId: string, newId = defaultId): RoutineDay[] | null => {
  const index = days.findIndex((d) => d.id === dayId)
  const day = days[index]
  if (!day) return null
  const copy = copyDay(day, t('routines.names.copy', { name: day.name }), newId)
  return [...days.slice(0, index + 1), copy, ...days.slice(index + 1)]
}

export type DayMove = { readonly fromDays: RoutineDay[]; readonly toDays: RoutineDay[] }

/** Takes the day out of `from` and appends it to `to`, same id. Null when it isn't in `from` or both are one routine. */
export const moveDay = (from: Routine, to: Routine, dayId: string): DayMove | null => {
  const day = from.days.find((d) => d.id === dayId)
  if (!day || from.id === to.id) return null
  return { fromDays: from.days.filter((d) => d.id !== dayId), toDays: [...to.days, day] }
}

export const patchDay = (days: readonly RoutineDay[], dayId: string, patch: Partial<Omit<RoutineDay, 'id'>>) =>
  days.map((d) => (d.id === dayId ? { ...d, ...patch } : d))

// --- Exercises in a day ---

export const newRoutineExercise = (pick: ExercisePick, restSec = DEFAULT_REST_SEC, newId = defaultId): RoutineExercise => ({
  id: newId(),
  exerciseId: pick.exerciseId,
  name: pick.name,
  restSec,
  sets: [EMPTY_SET],
})

export const patchExercise = (
  day: RoutineDay,
  exId: string,
  fn: (e: RoutineExercise) => RoutineExercise,
): RoutineDay => ({ ...day, exercises: day.exercises.map((e) => (e.id === exId ? fn(e) : e)) })

// --- From a workout back into a routine ---

/** Never write supersetId: undefined; Firestore rejects undefined fields. */
const supersetOf = ({ supersetId }: Pick<WorkoutExercise, 'supersetId'>) => (supersetId === undefined ? {} : { supersetId })

/** Sets as they stand in the session become the targets. Legacy exercises without an id can't be saved. */
export const fromWorkoutExercises = (exercises: readonly WorkoutExercise[], newId = defaultId): RoutineExercise[] =>
  exercises.flatMap(({ exerciseId, name, restSec, supersetId, sets }) =>
    exerciseId === undefined
      ? []
      : [
          {
            id: newId(),
            exerciseId,
            name,
            restSec,
            ...supersetOf({ supersetId }),
            sets: sets.slice(0, MAX_SETS).map((s) => ({
              kg: s.weightKg,
              reps: s.reps,
              durationSec: s.durationSec,
              distanceM: s.distanceM,
              kind: s.kind,
            })),
          },
        ],
  )

/**
 * Days with one exercise's rest changed on the given day (rest picked mid-workout sticks to the day).
 * Null when the day is gone or doesn't have that exercise, or the rest is already that value.
 */
export const daysWithRest = (
  days: readonly RoutineDay[],
  dayId: string,
  ref: ExerciseRef,
  restSec: number,
): RoutineDay[] | null => {
  const day = days.find((d) => d.id === dayId)
  const target = day?.exercises.find((e) => matchesExercise(e, ref))
  if (!day || !target || target.restSec === restSec) return null
  return patchDay(days, dayId, patchExercise(day, target.id, (e) => ({ ...e, restSec })))
}

/** Session exercises the day doesn't have yet (added or swapped in during the workout). */
export const exercisesNotInDay = (day: RoutineDay, exercises: readonly WorkoutExercise[]): WorkoutExercise[] =>
  exercises.filter((e) => !day.exercises.some((d) => matchesExercise(d, e)))

export type DayAfterWorkout = {
  readonly day: RoutineDay
  /** Day exercises whose sets, rest or superset changed. */
  readonly updated: readonly string[]
  /** Workout exercises the day didn't have. */
  readonly added: readonly string[]
  /** Day exercises removed during the workout. */
  readonly removed: readonly string[]
  /** Only the exercise order changed among the kept ones. */
  readonly reordered: boolean
}

const setTargets = (e: WorkoutExercise): RoutineSet[] =>
  e.sets
    .slice(0, MAX_SETS)
    .map((s) => ({ kg: s.weightKg, reps: s.reps, durationSec: s.durationSec, distanceM: s.distanceM, kind: s.kind }))

const sameSets = (a: readonly RoutineSet[], b: readonly RoutineSet[]) =>
  a.length === b.length &&
  a.every((s, i) => {
    const o = b[i]
    return o !== undefined && s.kg === o.kg && s.reps === o.reps && s.durationSec === o.durationSec && s.distanceM === o.distanceM && s.kind === o.kind
  })

/**
 * The day becomes the workout as it stands: same exercises in the same order, every set (ticked or
 * not, so added or deleted sets count) as the new targets. Kept exercises keep their routine id.
 * Legacy exercises without an id are skipped unless they match a day exercise. Null when nothing changed.
 */
export const dayAfterWorkout = (
  day: RoutineDay,
  exercises: readonly WorkoutExercise[],
  newId = defaultId,
): DayAfterWorkout | null => {
  const updated: string[] = []
  const added: string[] = []
  const used = new Set<string>()
  const nextExercises = exercises.flatMap((e): RoutineExercise[] => {
    const sets = setTargets(e)
    const kept = day.exercises.find((d) => !used.has(d.id) && matchesExercise(d, e))
    if (kept) {
      used.add(kept.id)
      if (sameSets(sets, kept.sets) && kept.restSec === e.restSec && kept.supersetId === e.supersetId) return [kept]
      updated.push(kept.name)
      return [{ id: kept.id, exerciseId: kept.exerciseId, name: kept.name, restSec: e.restSec, ...supersetOf(e), sets }]
    }
    if (e.exerciseId === undefined) return []
    added.push(e.name)
    return [{ id: newId(), exerciseId: e.exerciseId, name: e.name, restSec: e.restSec, ...supersetOf(e), sets }]
  })
  const removed = day.exercises.filter((d) => !used.has(d.id)).map((d) => d.name)
  const keptOrder = nextExercises.filter((e) => used.has(e.id)).map((e) => e.id)
  const reordered = keptOrder.join() !== day.exercises.filter((d) => used.has(d.id)).map((d) => d.id).join()
  if (updated.length === 0 && added.length === 0 && removed.length === 0 && !reordered) return null
  return { day: { ...day, exercises: nextExercises }, updated, added, removed, reordered }
}

/** Swap which exercise this is; set targets and rest stay. */
export const replaceRoutineExercise = (e: RoutineExercise, pick: ExercisePick): RoutineExercise => ({
  ...e,
  exerciseId: pick.exerciseId,
  name: pick.name,
})

/** New set copies the previous one: the common case is straight sets. */
export const addRoutineSet = (e: RoutineExercise): RoutineExercise =>
  // Copies the last set's targets, but a new set is a working set even after a warm-up.
  e.sets.length >= MAX_SETS ? e : { ...e, sets: [...e.sets, { ...(e.sets.at(-1) ?? EMPTY_SET), kind: 'normal' }] }

export const removeRoutineSet = (e: RoutineExercise, index: number): RoutineExercise => ({
  ...e,
  sets: e.sets.filter((_, i) => i !== index),
})

export const patchRoutineSet = (e: RoutineExercise, index: number, patch: Partial<RoutineSet>): RoutineExercise => ({
  ...e,
  sets: e.sets.map((s, i) => (i === index ? { ...s, ...patch } : s)),
})

// --- Migration from workoutTemplates ---

/** One-day routine; keeps the template id so re-running the migration overwrites instead of duplicating. */
export const templateToRoutine = (t: LegacyTemplate, newId = defaultId): Routine => ({
  id: t.id,
  name: t.name,
  createdAt: t.createdAt,
  sortOrder: null,
  days: [
    {
      id: newId(),
      name: t.name,
      exercises: t.exercises.map((e) => ({
        id: e.id,
        exerciseId: findLibraryExercise(e.name)?.id ?? legacyExerciseId(e.name),
        name: e.name,
        restSec: e.restSec,
        sets: Array.from({ length: e.sets }, () => ({ kg: e.targetKg, reps: e.targetReps, durationSec: null, distanceM: null, kind: 'normal' as const })),
      })),
    },
  ],
})
