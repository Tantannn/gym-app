import { skipToken, useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useFirestoreCollection } from '@/core/firestore/useFirestoreCollection'
import { useUid } from '@/features/auth'
import type { ExerciseNote } from '../types'
import {
  bodyWeightsCol,
  bodyWeightsQuery,
  customExercisesCol,
  customExercisesQuery,
  exerciseNotesCol,
  exerciseNotesQuery,
  mapBodyWeights,
  mapCustomExercises,
  mapExerciseNotes,
  mapRoutines,
  mapWorkouts,
  migrateLegacyTemplates,
  routinesCol,
  routinesQuery,
  workoutsCol,
  workoutsQuery,
} from './gymRepo'

export const gymKeys = {
  routines: (uid: string) => ['users', uid, 'routines'] as const,
  customExercises: (uid: string) => ['users', uid, 'customExercises'] as const,
  exerciseNotes: (uid: string) => ['users', uid, 'exerciseNotes'] as const,
  workouts: (uid: string) => ['users', uid, 'workouts'] as const,
  bodyWeights: (uid: string) => ['users', uid, 'bodyWeights'] as const,
}

const migrationStarted = new Set<string>()

export const useRoutines = () => {
  const uid = useUid()
  // Once per user per app run; the marker doc makes it a no-op after the first success.
  useEffect(() => {
    if (migrationStarted.has(uid)) return
    migrationStarted.add(uid)
    migrateLegacyTemplates(uid).catch((err) => {
      migrationStarted.delete(uid)
      console.error('[gym] template migration failed', err)
    })
  }, [uid])
  return useFirestoreCollection(gymKeys.routines(uid), routinesCol(uid), routinesQuery(uid), mapRoutines)
}

export const useCustomExercises = () => {
  const uid = useUid()
  return useFirestoreCollection(gymKeys.customExercises(uid), customExercisesCol(uid), customExercisesQuery(uid), mapCustomExercises)
}

/** Keeps the exercise notes loaded and live. Mounted once, at the gym shell; cards read with useExerciseNote. */
export const useExerciseNotesSync = (): void => {
  const uid = useUid()
  useFirestoreCollection(gymKeys.exerciseNotes(uid), exerciseNotesCol(uid), exerciseNotesQuery(uid), mapExerciseNotes)
}

/** One exercise's note: "" when it has none, undefined while loading. Reads the cache only, so a long list adds no listeners. */
export const useExerciseNote = (exerciseId: string | undefined): string | undefined => {
  const uid = useUid()
  const { data } = useQuery<ExerciseNote[]>({ queryKey: gymKeys.exerciseNotes(uid), queryFn: skipToken, staleTime: Infinity })
  return data && (data.find((n) => n.exerciseId === exerciseId)?.note.trim() ?? '')
}

/** At most one per day. */
export const useBodyWeights = () => {
  const uid = useUid()
  return useFirestoreCollection(gymKeys.bodyWeights(uid), bodyWeightsCol(uid), bodyWeightsQuery(uid), mapBodyWeights)
}

/** Newest first. */
export const useWorkouts = () => {
  const uid = useUid()
  return useFirestoreCollection(gymKeys.workouts(uid), workoutsCol(uid), workoutsQuery(uid), mapWorkouts)
}
