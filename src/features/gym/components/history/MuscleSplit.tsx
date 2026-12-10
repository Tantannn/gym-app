import { REGION_LABEL } from '../../exercises/bodyRegions'
import type { Workout } from '../../types'
import { BodyMap } from '../media/BodyMap'
import { useCombinedMedia, useMuscleDistribution } from '../media/useWorkoutMuscles'

const percent = (share: number) => `${Math.round(share * 100)}%`

/** Body map of the day plus how the sets split across muscles. */
export const MuscleSplit = ({ workout }: { readonly workout: Workout }) => {
  const media = useCombinedMedia(workout.exercises)
  const split = useMuscleDistribution(workout.exercises)
  if (split.length === 0) return null

  return (
    <section aria-labelledby="muscle-split-heading" className="space-y-4 border-t border-line pt-5">
      <h3 id="muscle-split-heading" className="text-lg font-semibold">
        Muscle Split
      </h3>
      <BodyMap media={media} />
      <ul className="space-y-2.5">
        {split.map((m) => (
          <li key={m.region} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3">
            <span className="truncate text-sm">{REGION_LABEL[m.region]}</span>
            <span className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
              {/* Bar length is data; the label next to it carries the number for screen readers. */}
              <span className="block h-full rounded-full bg-accent" style={{ width: percent(m.share) }} />
            </span>
            <span className="text-right text-sm text-muted tabular-nums">{percent(m.share)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
