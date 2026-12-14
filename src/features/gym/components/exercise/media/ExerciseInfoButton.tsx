import { useState } from 'react'
import type { ExerciseRef } from '../../../types'
import { ExerciseDetail } from '../exercise-detail/ExerciseDetail'
import { ExerciseThumb } from './ExerciseThumb'
import { useExerciseMedia } from './useExerciseMedia'

type Props = {
  readonly exercise: ExerciseRef
  /** Thumbnail + blue name as one target (exercise cards); thumbnail only otherwise (picker). */
  readonly withName?: boolean
}

/** Opens the exercise page: summary, history and how-to. */
export const ExerciseInfoButton = ({ exercise, withName = false }: Props) => {
  const media = useExerciseMedia(exercise)
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={withName ? undefined : `About ${exercise.name}`}
        className={`flex min-w-0 items-center gap-3 rounded-full text-left focus-visible:outline-2 focus-visible:outline-accent ${withName ? 'max-w-full pr-2' : 'shrink-0'}`}
      >
        <span className="size-11 shrink-0 overflow-hidden rounded-full bg-white">
          <ExerciseThumb name={exercise.name} media={media} />
        </span>
        {withName && <span className="truncate text-lg font-semibold text-accent">{exercise.name}</span>}
      </button>
      {open && <ExerciseDetail exercise={exercise} onClose={() => setOpen(false)} />}
    </>
  )
}
