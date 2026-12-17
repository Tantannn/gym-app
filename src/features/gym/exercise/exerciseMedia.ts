import type { CustomExercise, ExerciseRef } from '../types'
import { MUSCLE_REGIONS, type BodyRegion } from './bodyRegions'
import { findLibraryExercise } from './exerciseLogic'
import { DATASET_SHA, EXERCISE_MEDIA } from './exerciseMedia.generated'

export type ExerciseMedia = {
  /** free-exercise-db id; null when the dataset has no matching photo. */
  readonly photo: string | null
  readonly primary: readonly BodyRegion[]
  readonly secondary: readonly BodyRegion[]
}

const NO_MEDIA: ExerciseMedia = { photo: null, primary: [], secondary: [] }

// Pinned commit: jsDelivr serves it as immutable, so the WebView cache keeps photos for offline gym use.
const PHOTO_BASE = `https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@${DATASET_SHA}/exercises`

/**
 * Small start-position photo bundled in the app (public/, made by scripts/gen-exercise-thumbs.mjs):
 * works offline. A relative path: the web app serves it from its root, the Android side from assets/public.
 */
export const thumbPath = (photo: string): string => `exercise-thumbs/${photo}.webp`

/** Start and end position of the movement. */
export const photoUrls = (photo: string): readonly [string, string] => [
  `${PHOTO_BASE}/${photo}/0.jpg`,
  `${PHOTO_BASE}/${photo}/1.jpg`,
]

const isLibraryId = (id: string): id is keyof typeof EXERCISE_MEDIA => Object.hasOwn(EXERCISE_MEDIA, id)

/** Library by id, then library by name (history logged before ids), then custom exercise's coarse muscle. */
export const resolveExerciseMedia = (ref: ExerciseRef, customs: readonly CustomExercise[]): ExerciseMedia => {
  if (ref.exerciseId && isLibraryId(ref.exerciseId)) return EXERCISE_MEDIA[ref.exerciseId]
  const byName = findLibraryExercise(ref.name)
  if (byName && isLibraryId(byName.id)) return EXERCISE_MEDIA[byName.id]
  const custom = customs.find((c) => c.id === ref.exerciseId)
  return custom ? { photo: null, primary: MUSCLE_REGIONS[custom.muscle], secondary: [] } : NO_MEDIA
}
