import { useState } from 'react'
import type { ExerciseRef } from '../../types'
import { ExerciseInfoSheet } from './ExerciseInfoSheet'
import { ExerciseThumb } from './ExerciseThumb'
import { useExerciseMedia } from './useExerciseMedia'

/** Photo thumbnail; tapping it shows the movement photos and the muscles worked. */
export const ExerciseInfoButton = ({ exercise }: { readonly exercise: ExerciseRef }) => {
  const media = useExerciseMedia(exercise)
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`About ${exercise.name}`}
        className="size-10 shrink-0 overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-accent"
      >
        <ExerciseThumb name={exercise.name} media={media} />
      </button>
      {open && <ExerciseInfoSheet name={exercise.name} media={media} onClose={() => setOpen(false)} />}
    </>
  )
}
