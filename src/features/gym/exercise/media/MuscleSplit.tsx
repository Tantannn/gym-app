import { useTranslation } from '@/core/i18n'
import type { ExerciseRef, WorkoutSet } from '../../types'
import { BodyMap } from './BodyMap'
import { useCombinedMedia, useMuscleDistribution } from './useWorkoutMuscles'

const percent = (share: number) => `${Math.round(share * 100)}%`

type Props = { readonly exercises: readonly (ExerciseRef & { readonly sets: readonly WorkoutSet[] })[] }

/** Body map of the given exercises plus how their sets split across muscles. Null when nothing maps. */
export const MuscleSplit = ({ exercises }: Props) => {
  const media = useCombinedMedia(exercises)
  const split = useMuscleDistribution(exercises)
  const { t } = useTranslation()

  if (split.length === 0) return null

  return (
    <div className="space-y-4">
      <BodyMap media={media} />
      <ul className="space-y-2.5">
        {split.map((m) => (
          <li key={m.region} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3">
            <span className="truncate text-sm">{t(`picker.region.${m.region}`)}</span>
            <span className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
              {/* Bar length is data; the label next to it carries the number for screen readers. */}
              <span className="block h-full rounded-full bg-accent" style={{ width: percent(m.share) }} />
            </span>
            <span className="text-right text-sm text-muted tabular-nums">{percent(m.share)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
