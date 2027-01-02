import type { ExerciseRef } from '../types'
import { EXERCISE_ALIASES, EXERCISE_LIBRARY, type Equipment, type LibraryExercise, type Muscle } from './exerciseLibrary'

export const MUSCLE_LABEL = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  abs: 'Abs',
  cardio: 'Cardio',
  full_body: 'Full body',
} as const satisfies Record<Muscle, string>

export const EQUIPMENT_LABEL = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
  kettlebell: 'Kettlebell',
  band: 'Band',
  other: 'Other',
} as const satisfies Record<Equipment, string>

export const normalizeExerciseName = (name: string) => name.trim().toLowerCase()

/** Same exercise: by id when both sides have one, else by name (history logged before ids existed). */
export const matchesExercise = (a: ExerciseRef, b: ExerciseRef): boolean =>
  a.exerciseId && b.exerciseId
    ? a.exerciseId === b.exerciseId
    : normalizeExerciseName(a.name) === normalizeExerciseName(b.name)

/** Picks that are already in `existing` (same exercise). */
export const alreadyAdded = <T extends ExerciseRef,>(picks: readonly T[], existing: readonly ExerciseRef[]): T[] =>
  picks.filter((p) => existing.some((e) => matchesExercise(e, p)))

/** Replacing would put an exercise in the list twice. Picking the one being replaced changes nothing, so it is fine. */
export const replaceMakesDuplicate = (pick: ExerciseRef, replacing: ExerciseRef, existing: readonly ExerciseRef[]): boolean =>
  !matchesExercise(pick, replacing) && existing.some((e) => matchesExercise(e, pick))

export type ExerciseFilter = {
  readonly query: string
  readonly muscle: Muscle | null
  readonly equipment: Equipment | null
}

const ALIASES: Readonly<Record<string, string | undefined>> = EXERCISE_ALIASES

/** Name, aliases and muscle group: what a query word may match. */
const searchText = (e: LibraryExercise) =>
  normalizeExerciseName(`${e.name} ${ALIASES[e.id] ?? ''} ${MUSCLE_LABEL[e.muscle]}`)

/** Every query word must appear in the name, an alias or the muscle group; results sorted by name. */
export const filterExercises = <T extends LibraryExercise,>(list: readonly T[], f: ExerciseFilter): T[] => {
  const words = normalizeExerciseName(f.query).split(/\s+/).filter(Boolean)
  return list
    .filter((e) => (f.muscle === null || e.muscle === f.muscle) && (f.equipment === null || e.equipment === f.equipment))
    .filter((e) => {
      const text = searchText(e)
      return words.every((w) => text.includes(w))
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Library entry with this exact name (case-insensitive), used to give legacy names an id. */
export const findLibraryExercise = (name: string): LibraryExercise | undefined => {
  const key = normalizeExerciseName(name)
  return EXERCISE_LIBRARY.find((e) => normalizeExerciseName(e.name) === key)
}

/** Stable id for a free-text exercise name that matches nothing in the library. */
export const legacyExerciseId = (name: string) => `legacy:${normalizeExerciseName(name)}`
