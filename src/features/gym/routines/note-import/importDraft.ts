import { newId as defaultId } from '@/core/newId'
import type { LibraryExercise } from '../../exercise/exerciseLibrary'
import { clipWords, DEFAULT_REST_SEC, type RoutineDay } from '../../types'
import type { ExercisePick } from '../routineLogic'
import { guessExercise } from './guessExercise'
import type { NoteExercise, NotePlan } from './parseRoutineNote'

type NewId = () => string

export type DraftExercise = {
  readonly id: string
  /** The name as written in the note. */
  readonly written: string
  /** Null until the user picks one; left out of the routine if they never do. */
  readonly pick: ExercisePick | null
  readonly sets: number
  readonly reps: number | null
  readonly durationSec: number | null
}

export type DraftDay = {
  readonly id: string
  readonly name: string
  readonly note: string
  readonly restSec: number
  readonly exercises: readonly DraftExercise[]
}

export type DraftPlan = {
  readonly id: string
  readonly name: string
  readonly note: string
  readonly days: readonly DraftDay[]
}

const draftExercises = (line: NoteExercise, list: readonly LibraryExercise[], newId: NewId): DraftExercise[] => {
  const drafts = line.names.map((written): DraftExercise => {
    const found = guessExercise(written, list)
    const pick = found && { exerciseId: found.id, name: found.name }
    return { id: newId(), written, pick, sets: line.sets, reps: line.reps, durationSec: line.durationSec }
  })
  // "Squat (Low Bar or High Bar)" is one library exercise: keep it once.
  return drafts.filter((d, i) => d.pick === null || drafts.findIndex((o) => o.pick?.exerciseId === d.pick?.exerciseId) === i)
}

/** Ties in matching go to the earlier entry, so put the user's own exercises first in `list`. */
export const draftPlans = (
  plans: readonly NotePlan[],
  list: readonly LibraryExercise[],
  fallbackName: string,
  newId: NewId = defaultId,
): DraftPlan[] =>
  plans.map((plan) => ({
    id: newId(),
    name: plan.name || fallbackName,
    note: plan.text,
    days: plan.days.map((day) => ({
      id: newId(),
      name: day.name || fallbackName,
      note: day.text,
      restSec: day.restSec ?? DEFAULT_REST_SEC,
      exercises: day.exercises.flatMap((line) => draftExercises(line, list, newId)),
    })),
  }))

/** Every plan with one exercise changed, or removed when `change` returns null. */
export const changeExercise = (
  plans: readonly DraftPlan[],
  exerciseId: string,
  change: (e: DraftExercise) => DraftExercise | null,
): DraftPlan[] =>
  plans.map((plan) => ({
    ...plan,
    days: plan.days.map((day) => ({
      ...day,
      exercises: day.exercises.flatMap((e) => (e.id === exerciseId ? (change(e) ?? []) : e)),
    })),
  }))

export const allExercises = (plans: readonly DraftPlan[]): DraftExercise[] =>
  plans.flatMap((p) => p.days.flatMap((d) => d.exercises))

/** False when nothing in it was matched or picked: creating it would only give an empty routine. */
export const hasPicks = (plan: DraftPlan): boolean => plan.days.some((d) => d.exercises.some((e) => e.pick !== null))

/**
 * A day whose exercises were all removed goes; one with only unmatched names stays, for its text.
 * Never write note: undefined; Firestore rejects undefined fields.
 */
export const toRoutineDays = (plan: DraftPlan): RoutineDay[] =>
  plan.days.filter((day) => day.exercises.length > 0).map((day) => ({
    id: day.id,
    name: day.name,
    ...(day.note !== '' && { note: clipWords(day.note) }),
    exercises: day.exercises.flatMap(({ id, pick, sets, reps, durationSec }) =>
      pick === null
        ? []
        : {
            id,
            ...pick,
            restSec: day.restSec,
            sets: Array.from({ length: sets }, () => ({ kg: null, reps, durationSec, distanceM: null, kind: 'normal' as const })),
          },
    ),
  }))
