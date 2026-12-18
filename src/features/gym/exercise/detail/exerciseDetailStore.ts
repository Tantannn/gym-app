import { useSyncExternalStore } from 'react'
import type { ExerciseRef } from '../../types'

// The exercise whose detail screen is open; null = closed. Lives outside React so any button can open it.
let current: ExerciseRef | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Any info button calls this; ExerciseDetailHost renders the screen. */
export const openExerciseDetail = (exercise: ExerciseRef) => {
  current = exercise
  emit()
}

export const closeExerciseDetail = () => {
  current = null
  emit()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useExerciseDetail = (): ExerciseRef | null => useSyncExternalStore(subscribe, () => current)
