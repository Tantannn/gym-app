import { useTranslation } from '@/core/i18n'
import { HeatBodyMap } from '../../exercise/media/BodyMap'
import { useMuscleDistribution } from '../../exercise/media/useWorkoutMuscles'
import { heatLevels } from '../../exercise/muscleLogic'
import type { WorkoutExercise } from '../../types'
import { SlideFrame } from './slides/SlideFrame'

type Props = { readonly exercises: readonly WorkoutExercise[]; readonly weeks: number }

/** The most-trained muscle and the whole year on the body map. */
export const MuscleSlide = ({ exercises, weeks }: Props) => {
  const { t } = useTranslation()
  const shares = useMuscleDistribution(exercises)

  const top = shares[0]

  return (
    <SlideFrame
      tone="accent"
      eyebrow={t('recap.muscles.eyebrow')}
      hero={top && t(`picker.region.${top.region}`)}
      unit={top && t('recap.muscles.unit', { percent: Math.round(top.share * 100) })}
    >
      <HeatBodyMap heat={heatLevels(shares, weeks)} />
    </SlideFrame>
  )
}
