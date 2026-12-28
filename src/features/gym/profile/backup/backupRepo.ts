import { doc, getDocsFromServer, writeBatch, type CollectionReference, type QuerySnapshot } from 'firebase/firestore'
import { isTombstone, syncStamp } from '@/core/firestore/deltaSync'
import { db } from '@/core/firestore/firebase'
import {
  bodyWeightsCol,
  customExercisesCol,
  exerciseNotesCol,
  mapBodyWeights,
  mapCustomExercises,
  mapExerciseNotes,
  mapRoutines,
  mapWorkouts,
  routinesCol,
  workoutsCol,
} from '../../data/gymRepo'
import type { ExistingIds, GymData } from './backupLogic'

const BATCH_SIZE = 400

const COLLECTIONS = {
  workouts: workoutsCol,
  routines: routinesCol,
  customExercises: customExercisesCol,
  exerciseNotes: exerciseNotesCol,
  bodyWeights: bodyWeightsCol,
} as const satisfies Record<keyof GymData, (uid: string) => CollectionReference>

const liveIds = (snap: QuerySnapshot) => new Set(snap.docs.filter((d) => !isTombstone(d.data())).map((d) => d.id))

/**
 * Everything the account has. From the server on purpose (rejects offline): this device's cache may be
 * incomplete, giving a partial backup or an import that overwrites docs it hadn't downloaded yet.
 */
export const readAccount = async (uid: string): Promise<{ data: GymData; ids: ExistingIds }> => {
  const [workouts, routines, customExercises, exerciseNotes, bodyWeights] = await Promise.all([
    getDocsFromServer(workoutsCol(uid)),
    getDocsFromServer(routinesCol(uid)),
    getDocsFromServer(customExercisesCol(uid)),
    getDocsFromServer(exerciseNotesCol(uid)),
    getDocsFromServer(bodyWeightsCol(uid)),
  ])
  const notes = mapExerciseNotes(exerciseNotes)
  const blankNotes = new Set(notes.filter((n) => !n.note.trim()).map((n) => n.id))
  return {
    data: {
      workouts: mapWorkouts(workouts),
      routines: mapRoutines(routines),
      customExercises: mapCustomExercises(customExercises),
      exerciseNotes: notes,
      bodyWeights: mapBodyWeights(bodyWeights),
    },
    ids: {
      workouts: liveIds(workouts),
      routines: liveIds(routines),
      customExercises: liveIds(customExercises),
      exerciseNotes: new Set([...liveIds(exerciseNotes)].filter((id) => !blankNotes.has(id))),
      bodyWeights: liveIds(bodyWeights),
    },
  }
}

/** Resolves once the server has everything. If it fails halfway, importing the same file again finishes the job. */
export const writeItems = async (uid: string, data: GymData): Promise<void> => {
  const writes = (Object.keys(COLLECTIONS) as (keyof GymData)[]).flatMap((key) =>
    data[key].map((item) => ({ ref: doc(COLLECTIONS[key](uid), item.id), item })),
  )
  for (let i = 0; i < writes.length; i += BATCH_SIZE) {
    const batch = writeBatch(db)
    for (const { ref, item } of writes.slice(i, i + BATCH_SIZE)) batch.set(ref, { ...item, ...syncStamp() })
    await batch.commit()
  }
}
