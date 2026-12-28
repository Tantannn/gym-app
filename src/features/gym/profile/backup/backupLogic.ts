import { z } from 'zod'
import {
  bodyWeightSchema,
  customExerciseSchema,
  exerciseNoteDocId,
  exerciseNoteSchema,
  routineSchema,
  workoutSchema,
  type BodyWeight,
  type CustomExercise,
  type ExerciseNote,
  type Routine,
  type Workout,
} from '../../types'

export type GymData = {
  readonly workouts: readonly Workout[]
  readonly routines: readonly Routine[]
  readonly customExercises: readonly CustomExercise[]
  readonly exerciseNotes: readonly ExerciseNote[]
  readonly bodyWeights: readonly BodyWeight[]
}
/** Doc ids already in the account, per collection. */
export type ExistingIds = Readonly<Record<keyof GymData, ReadonlySet<string>>>

// Ids become Firestore paths: "/" would point at another collection, the rest are reserved names.
const docId = z.string().regex(/^(?!\.{1,2}$)(?!__.*__$)[^/]+$/)

const backupSchema = z.object({
  app: z.literal('lift-log'),
  version: z.literal(1),
  exportedAt: z.string(),
  data: z.object({
    workouts: z.array(workoutSchema.extend({ id: docId })),
    routines: z.array(routineSchema.extend({ id: docId })),
    customExercises: z.array(customExerciseSchema.extend({ id: docId })),
    exerciseNotes: z.array(exerciseNoteSchema),
    // Added later: older backups have none.
    bodyWeights: z.array(bodyWeightSchema).default([]),
  }),
})

export const backupFileName = (day: string) => `lift-log-backup-${day}.json`

export const serializeBackup = (data: GymData, now: Date): string =>
  JSON.stringify({ app: 'lift-log', version: 1, exportedAt: now.toISOString(), data })

/** null = not a Lift Log backup, or damaged. All or nothing, so a bad file never imports halfway. */
export const parseBackup = (text: string): GymData | null => {
  try {
    const { data } = backupSchema.parse(JSON.parse(text))
    // Schemas may leave `note: undefined`, which Firestore rejects; a JSON round trip drops those keys.
    return JSON.parse(JSON.stringify(data)) as GymData
  } catch {
    return null
  }
}

const notIn = <T extends { readonly id: string },>(items: readonly T[], existing: ReadonlySet<string>): T[] => [
  ...new Map(items.filter((i) => !existing.has(i.id)).map((i) => [i.id, i])).values(),
]

/** What the account lacks. Items it already has are left out, so importing never changes them. */
export const missingFrom = (backup: GymData, existing: ExistingIds): GymData => ({
  workouts: notIn(backup.workouts, existing.workouts),
  routines: notIn(backup.routines, existing.routines),
  customExercises: notIn(backup.customExercises, existing.customExercises),
  exerciseNotes: notIn(
    // An empty note means "removed". The id always follows from the exercise.
    backup.exerciseNotes.filter((n) => n.note.trim()).map((n) => ({ ...n, id: exerciseNoteDocId(n.exerciseId) })),
    existing.exerciseNotes,
  ),
  bodyWeights: notIn(backup.bodyWeights, existing.bodyWeights),
})

export const countItems = (d: GymData): number =>
  d.workouts.length + d.routines.length + d.customExercises.length + d.exerciseNotes.length + d.bodyWeights.length
