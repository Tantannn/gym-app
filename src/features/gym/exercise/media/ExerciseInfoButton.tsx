import { useTranslation } from '@/core/i18n'
import type { ExerciseRef } from '../../types'
import { ExerciseThumb } from './ExerciseThumb'
import { useExerciseMedia } from './useExerciseMedia'
import { openExerciseDetail } from '../detail/exerciseDetailStore'

type Props = {
  readonly exercise: ExerciseRef
  /** Thumbnail + blue name as one target (exercise cards); thumbnail only otherwise (picker). */
  readonly withName?: boolean
}

/** Opens the exercise page: summary, history and how-to. */
export const ExerciseInfoButton = ({ exercise, withName = false }: Props) => {
  const media = useExerciseMedia(exercise)
  const { t } = useTranslation()

  return (
    <>
      <button
        type="button"
        onClick={() => openExerciseDetail(exercise)}
        aria-label={withName ? undefined : t('picker.aboutExercise', { name: exercise.name })}
        className={`flex min-w-0 items-center gap-3 rounded-full text-left focus-visible:outline-2 focus-visible:outline-accent ${withName ? 'max-w-full pr-2' : 'shrink-0'}`}
      >
        <span className="size-11 shrink-0 overflow-hidden rounded-full bg-white">
          <ExerciseThumb name={exercise.name} media={media} />
        </span>
        {withName && <span className="truncate text-lg font-semibold text-accent">{exercise.name}</span>}
      </button>
    </>
  )
}
