import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
  type QueryDocumentSnapshot,
  type QuerySnapshot,
} from 'firebase/firestore'
import type { z } from 'zod'
import { isTombstone, syncStamp, tombstone } from '@/core/firestore/deltaSync'
import { db } from '@/core/firestore/firebase'
import type { Equipment, Muscle } from '../exercise/exerciseLibrary'
import { newDay, sortRoutines, templateToRoutine } from '../routines/routineLogic'
import {
  bodyWeightSchema,
  clipWords,
  customExerciseSchema,
  exerciseNoteDocId,
  exerciseNoteSchema,
  legacyTemplateSchema,
  routineSchema,
  workoutSchema,
  type BodyWeight,
  type CustomExercise,
  type ExerciseNote,
  type Routine,
  type RoutineDay,
  type Workout,
} from '../types'

export const routinesCol = (uid: string) => collection(db, 'users', uid, 'routines')
export const customExercisesCol = (uid: string) => collection(db, 'users', uid, 'customExercises')
export const exerciseNotesCol = (uid: string) => collection(db, 'users', uid, 'exerciseNotes')
export const workoutsCol = (uid: string) => collection(db, 'users', uid, 'workouts')
export const bodyWeightsCol = (uid: string) => collection(db, 'users', uid, 'bodyWeights')
const legacyTemplatesCol = (uid: string) => collection(db, 'users', uid, 'workoutTemplates')
const migrationDoc = (uid: string) => doc(db, 'users', uid, 'gymSettings', 'migration')

export const routinesQuery = (uid: string) => query(routinesCol(uid), orderBy('createdAt'))
export const customExercisesQuery = (uid: string) => query(customExercisesCol(uid), orderBy('name'))
export const exerciseNotesQuery = (uid: string) => query(exerciseNotesCol(uid), orderBy('exerciseId'))
export const workoutsQuery = (uid: string) => query(workoutsCol(uid), orderBy('startedAt', 'desc'))
export const bodyWeightsQuery = (uid: string) => query(bodyWeightsCol(uid))

const parseDocs =
  <S extends z.ZodType>(schema: S, label: string) =>
  (docs: readonly QueryDocumentSnapshot[]): z.infer<S>[] =>
    docs.flatMap((d) => {
      if (isTombstone(d.data())) return []
      const parsed = schema.safeParse({ ...d.data(), id: d.id })
      if (!parsed.success) console.warn(`[${label}] skipping malformed doc`, d.id, parsed.error)
      return parsed.success ? [parsed.data] : []
    })

const parseRoutines = parseDocs(routineSchema, 'routines')
const parseCustomExercises = parseDocs(customExerciseSchema, 'customExercises')
const parseExerciseNotes = parseDocs(exerciseNoteSchema, 'exerciseNotes')
const parseWorkouts = parseDocs(workoutSchema, 'workouts')
const parseBodyWeights = parseDocs(bodyWeightSchema, 'bodyWeights')
const parseLegacyTemplates = parseDocs(legacyTemplateSchema, 'workoutTemplates')

export const mapRoutines = (snap: QuerySnapshot) => sortRoutines(parseRoutines(snap.docs))
export const mapCustomExercises = (snap: QuerySnapshot) => parseCustomExercises(snap.docs)
export const mapExerciseNotes = (snap: QuerySnapshot) => parseExerciseNotes(snap.docs)
export const mapWorkouts = (snap: QuerySnapshot) => parseWorkouts(snap.docs)
export const mapBodyWeights = (snap: QuerySnapshot) => parseBodyWeights(snap.docs)

const logWriteError = (err: unknown) => console.error('[gym] write failed', err)

// Fire-and-forget writes: the snapshot listener shows them instantly, even offline.
export const createRoutine = (uid: string, name: string, days: RoutineDay[] = [newDay('Day 1')], note = ''): string => {
  const ref = doc(routinesCol(uid))
  const now = new Date()
  const routine: Routine = { id: ref.id, name, days, createdAt: now.toISOString(), sortOrder: now.getTime(), ...(note !== '' && { note: clipWords(note) }) }
  setDoc(ref, { ...routine, ...syncStamp() }).catch(logWriteError)
  return ref.id
}

export const updateRoutine = (uid: string, id: string, patch: Partial<Pick<Routine, 'name' | 'days' | 'note'>>) => {
  updateDoc(doc(routinesCol(uid), id), { ...patch, ...syncStamp() }).catch(logWriteError)
}

/** One batch, so the day is never in both routines or in neither. */
export const writeDayMove = (uid: string, fromId: string, fromDays: RoutineDay[], toId: string, toDays: RoutineDay[]) => {
  const batch = writeBatch(db)
  batch.update(doc(routinesCol(uid), fromId), { days: fromDays, ...syncStamp() })
  batch.update(doc(routinesCol(uid), toId), { days: toDays, ...syncStamp() })
  batch.commit().catch(logWriteError)
}

/** One batch: sortOrder = position for every routine in `ids`. */
export const writeRoutineOrder = (uid: string, ids: readonly string[]) => {
  const batch = writeBatch(db)
  ids.forEach((id, i) => batch.update(doc(routinesCol(uid), id), { sortOrder: i, ...syncStamp() }))
  batch.commit().catch(logWriteError)
}

export const deleteRoutine = (uid: string, id: string) => {
  updateDoc(doc(routinesCol(uid), id), tombstone()).catch(logWriteError)
}

export const createCustomExercise = (uid: string, name: string, muscle: Muscle, equipment: Equipment): CustomExercise => {
  const ref = doc(customExercisesCol(uid))
  const exercise: CustomExercise = { id: ref.id, name, muscle, equipment, createdAt: new Date().toISOString() }
  setDoc(ref, { ...exercise, ...syncStamp() }).catch(logWriteError)
  return exercise
}

export const saveExerciseNote = (uid: string, exerciseId: string, note: string) => {
  const id = exerciseNoteDocId(exerciseId)
  const data: ExerciseNote = { id, exerciseId, note }
  setDoc(doc(exerciseNotesCol(uid), id), { ...data, ...syncStamp() }).catch(logWriteError)
}

export const saveWorkout = (uid: string, workout: Workout) => {
  setDoc(doc(workoutsCol(uid), workout.id), { ...workout, ...syncStamp() }).catch(logWriteError)
}

export const deleteWorkout = (uid: string, id: string) => {
  updateDoc(doc(workoutsCol(uid), id), tombstone()).catch(logWriteError)
}

export const saveBodyWeight = (uid: string, weight: BodyWeight) => {
  setDoc(doc(bodyWeightsCol(uid), weight.id), { ...weight, ...syncStamp() }).catch(logWriteError)
}

export const deleteBodyWeight = (uid: string, id: string) => {
  updateDoc(doc(bodyWeightsCol(uid), id), tombstone()).catch(logWriteError)
}

/**
 * One-time: workoutTemplates -> one-day routines, in one batch with a gymSettings/migration marker.
 * Skipped once marked or when routines already exist. Routine ids reuse template ids, so a re-run overwrites.
 */
export const migrateLegacyTemplates = async (uid: string): Promise<void> => {
  // Remembered locally too, so a normal app start costs no read for this check.
  const localKey = `gym.templatesMigrated.${uid}`
  if (localStorage.getItem(localKey)) return
  if ((await getDoc(migrationDoc(uid))).exists()) {
    localStorage.setItem(localKey, '1')
    return
  }
  const marker = { templatesToRoutinesAt: new Date().toISOString() }
  const existing = await getDocs(query(routinesCol(uid), limit(1)))
  const templates = existing.empty ? parseLegacyTemplates((await getDocs(legacyTemplatesCol(uid))).docs) : []
  const batch = writeBatch(db)
  for (const t of templates) batch.set(doc(routinesCol(uid), t.id), { ...templateToRoutine(t), ...syncStamp() })
  batch.set(migrationDoc(uid), marker)
  await batch.commit()
  localStorage.setItem(localKey, '1')
}
