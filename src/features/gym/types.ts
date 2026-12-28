import { z } from 'zod'
import { EQUIPMENT, MUSCLES } from './exercise/exerciseLibrary'
import { MAX_DURATION_SEC } from './log/trackLogic'

export const gymTabSchema = z.enum(['home', 'workout', 'profile'])
export type GymTab = z.infer<typeof gymTabSchema>

/**
 * Open page, kept in the URL so reload returns to it: a day (details, or its editor when `editing`),
 * or on the profile tab the monthly report of `reportMonth` ("YYYY-MM").
 */
export type GymLocation = {
  readonly routineId?: string
  readonly dayId?: string
  readonly editing?: boolean
  readonly reportMonth?: string
}

/** Shared by inputs, schema and clamping. */
export const MAX_WEIGHT_KG = 1000
export const MAX_REPS = 999
export const MAX_SETS = 20
/** Reps in reserve; the top value means "4 or more". */
export const MAX_RIR = 4
export const MAX_REST_SEC = 600
export const DEFAULT_REST_SEC = 90
export const REST_STEP_SEC = 15
/** Longest workout duration you can type in when editing history. */
export const MAX_WORKOUT_SEC = 24 * 3600 - 60

const restSecSchema = z.number().int().min(0).max(MAX_REST_SEC).default(DEFAULT_REST_SEC)
const kgSchema = z.number().min(0).max(MAX_WEIGHT_KG).nullable()
const repsSchema = z.number().int().min(0).max(MAX_REPS).nullable()
// Added later: default so older docs still parse. Seconds / metres.
const durationSchema = z.number().int().min(0).max(MAX_DURATION_SEC).nullable().default(null)
const distanceSchema = z.number().min(0).max(1_000_000).nullable().default(null)
// Added later: optional effort rating, null until picked after ticking.
const rirSchema = z.number().int().min(0).max(MAX_RIR).nullable().catch(null).default(null)

// --- Set kinds: warm-ups are logged but never count toward stats, PRs or volume; failure and drop sets do ---

export const SET_KINDS = ['normal', 'warmup', 'failure', 'drop'] as const
export type SetKind = (typeof SET_KINDS)[number]
// Added later: older docs have no kind and are working sets.
const setKindSchema = z.enum(SET_KINDS).catch('normal')

type HasKind = { readonly kind: SetKind }
export const isWarmup = (s: HasKind): boolean => s.kind === 'warmup'
export const workingSets = <S extends HasKind,>(sets: readonly S[]): S[] => sets.filter((s) => !isWarmup(s))
const KIND_LETTER = { warmup: 'W', failure: 'F', drop: 'D' } as const satisfies Record<Exclude<SetKind, 'normal'>, string>

/** Badge text per set: a letter for warm-up / failure / drop, normal sets numbered 1..n (like Hevy). */
export const labelSets = <S extends HasKind,>(sets: readonly S[]): { set: S; label: string }[] => {
  let n = 0
  return sets.map((set) => ({ set, label: set.kind === 'normal' ? String(++n) : KIND_LETTER[set.kind] }))
}
export const setLabels = (sets: readonly HasKind[]): string[] => labelSets(sets).map((s) => s.label)

/** Free-text note on a logged workout (Edit Workout), a routine or a routine day (their menu's Add note). */
export const MAX_NOTE_WORDS = 250

export const countWords = (text: string): number => text.match(/\S+/g)?.length ?? 0

/** Cuts `text` after its `max`-th word, keeping the user's spacing and line breaks before that. */
export const clipWords = (text: string, max = MAX_NOTE_WORDS): string => {
  const words = [...text.matchAll(/\S+/g)]
  const last = words[max - 1]
  return words.length <= max || !last ? text : text.slice(0, last.index + last[0].length)
}

// Added later: older docs have no note.
const noteSchema = z.string().transform((t) => clipWords(t)).optional().catch(undefined)

// --- Routines: users/{uid}/routines/{id} ---

export const routineSetSchema = z.object({
  kg: kgSchema,
  reps: repsSchema,
  durationSec: durationSchema,
  distanceM: distanceSchema,
  kind: setKindSchema,
})
export type RoutineSet = z.infer<typeof routineSetSchema>

export const routineExerciseSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  name: z.string(),
  restSec: restSecSchema,
  /** Neighbours with the same id are done as a superset (exercise-card/superset). Absent = on its own. */
  supersetId: z.string().optional(),
  sets: z.array(routineSetSchema).max(MAX_SETS).default([]),
})
export type RoutineExercise = z.infer<typeof routineExerciseSchema>

export const routineDaySchema = z.object({
  id: z.string(),
  name: z.string(),
  note: noteSchema,
  exercises: z.array(routineExerciseSchema).default([]),
})
export type RoutineDay = z.infer<typeof routineDaySchema>

export const routineSchema = z.object({
  id: z.string(),
  name: z.string(),
  note: noteSchema,
  days: z.array(routineDaySchema).default([]),
  createdAt: z.string(),
  /** Set by drag reorder; older routines without one sort by createdAt. */
  sortOrder: z.number().nullable().default(null),
})
export type Routine = z.infer<typeof routineSchema>

/** Legacy users/{uid}/workoutTemplates — read only by the one-time migration. */
export const legacyTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  exercises: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        sets: z.number().int().min(1).max(MAX_SETS).catch(3),
        targetReps: repsSchema.catch(null).default(null),
        targetKg: kgSchema.catch(null).default(null),
        restSec: restSecSchema.catch(DEFAULT_REST_SEC),
      }),
    )
    .default([]),
  createdAt: z.string(),
})
export type LegacyTemplate = z.infer<typeof legacyTemplateSchema>

// --- Sessions and history ---

export const setSchema = z.object({
  id: z.string(),
  weightKg: kgSchema,
  reps: repsSchema,
  durationSec: durationSchema,
  distanceM: distanceSchema,
  kind: setKindSchema,
  rir: rirSchema,
  isDone: z.boolean(),
})
export type WorkoutSet = z.infer<typeof setSchema>

export const workoutExerciseSchema = z.object({
  id: z.string(),
  /** Missing on workouts logged before the exercise library existed; match those by name. */
  exerciseId: z.string().optional(),
  name: z.string(),
  sets: z.array(setSchema),
  restSec: restSecSchema,
  /** Neighbours with the same id are done as a superset (exercise-card/superset). Absent = on its own. */
  supersetId: z.string().optional(),
})
export type WorkoutExercise = z.infer<typeof workoutExerciseSchema>

/** In-progress session: lives on the device until finished. */
export const activeSessionSchema = z.object({
  id: z.string(),
  name: z.string(),
  routineId: z.string().nullable().default(null),
  dayId: z.string().nullable().default(null),
  startedAt: z.string(),
  /** Set while the workout clock is paused; null when running. */
  pausedAt: z.string().nullable().default(null),
  /** Paused time already over, left out of the duration. */
  pausedSec: z.number().int().min(0).default(0),
  exercises: z.array(workoutExerciseSchema),
  /** Timed set being counted right now (setTimerLogic); absent when none. startedAt is epoch ms. */
  setTimer: z.object({ setId: z.string(), startedAt: z.number() }).optional().catch(undefined),
})
export type ActiveSession = z.infer<typeof activeSessionSchema>

/** Finished session: stored in Firestore. */
export const workoutSchema = activeSessionSchema.omit({ setTimer: true }).extend({
  note: noteSchema,
  finishedAt: z.string(),
  durationSec: z.number().int().min(0),
})
export type Workout = z.infer<typeof workoutSchema>

/** What identifies an exercise across routines, sessions and history. */
export type ExerciseRef = { readonly exerciseId?: string; readonly name: string }

// --- Exercise notes: users/{uid}/exerciseNotes/{exerciseNoteDocId} ---

/** One standing note per exercise (seat height, grip), shared by every routine. Empty = removed. */
export const exerciseNoteSchema = z.object({
  id: z.string(),
  exerciseId: z.string(),
  note: z.string().transform((t) => clipWords(t)),
})
export type ExerciseNote = z.infer<typeof exerciseNoteSchema>

/** Legacy ids hold free-text names, which may contain "/": not allowed in a Firestore doc id. */
export const exerciseNoteDocId = (exerciseId: string): string => encodeURIComponent(exerciseId)

// --- Body weight: users/{uid}/bodyWeights/{YYYY-MM-DD}, one per local day ---

export const MIN_BODY_KG = 20
export const MAX_BODY_KG = 1000

export const bodyWeightSchema = z.object({
  /** The local day, `YYYY-MM-DD`. */
  id: z.iso.date(),
  kg: z.number().min(MIN_BODY_KG).max(MAX_BODY_KG),
})
export type BodyWeight = z.infer<typeof bodyWeightSchema>

// --- Custom exercises: users/{uid}/customExercises/{id} ---

export const customExerciseSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  muscle: z.enum(MUSCLES).catch('full_body'),
  equipment: z.enum(EQUIPMENT).catch('other'),
  createdAt: z.string(),
})
export type CustomExercise = z.infer<typeof customExerciseSchema>
