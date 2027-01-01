import { useTranslation } from '@/core/i18n'
import type { Workout } from '../../types'
import { RecapSlide } from './RecapSlide'
import { StoryPlayer } from './player/StoryPlayer'
import { slidesFor, yearRecap } from './yearLogic'

type Props = { readonly workouts: readonly Workout[]; readonly year: number; readonly onClose: () => void }

/** The year as a full-screen story. */
export const YearRecap = ({ workouts, year, onClose }: Props) => {
  const { t } = useTranslation()

  const recap = yearRecap(workouts, year)

  if (!recap) return null
  return (
    <StoryPlayer
      label={t('recap.title', { year })}
      slides={slidesFor(recap).map((id) => ({ id, content: <RecapSlide id={id} recap={recap} /> }))}
      onClose={onClose}
    />
  )
}
