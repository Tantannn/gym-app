import { GROUP_LABEL } from '../../../exercises/bodyRegions'
import { groupSets } from '../../../exercises/muscleLogic'
import { workoutsThisWeek } from '../../../progress/calendarLogic'
import { formatWorkoutTime } from '../../../session/sessionLogic'
import type { Workout } from '../../../types'
import { BodyMap } from '../../media/BodyMap'
import { useCombinedMedia, useMuscleDistribution } from '../../media/useWorkoutMuscles'

/** Secondary muscles count half a set, so a group can hold 0.5; never show a trained group as 0. */
const setCount = (sets: number) => Math.max(1, Math.round(sets))

/** This week at a glance: how much, and which muscle groups got work (and which didn't yet). */
export const WeekSummary = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const week = workoutsThisWeek(workouts, new Date())
  const exercises = week.flatMap((w) => w.exercises)
  const media = useCombinedMedia(exercises)
  const groups = groupSets(useMuscleDistribution(exercises))
  const durationSec = week.reduce((a, w) => a + w.durationSec, 0)

  return (
    <div className="space-y-3 rounded-xl bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-semibold">This week</h3>
        <p className="text-sm text-muted tabular-nums">
          {week.length} workout{week.length === 1 ? '' : 's'}
          {week.length > 0 && ` · ${formatWorkoutTime(durationSec)}`}
        </p>
      </div>
      {week.length === 0 ? (
        <p className="py-2 text-sm text-muted">No workouts yet this week.</p>
      ) : (
        <div className="flex items-center gap-3">
          <BodyMap media={media} size="sm" />
          <ul aria-label="Muscle groups this week" className="grid flex-1 grid-cols-3 gap-1.5">
            {groups.map(({ group, sets }) => (
              <li
                key={group}
                className={`rounded-lg px-2 py-1.5 ${sets > 0 ? 'bg-accent/15' : 'bg-surface-2 text-muted'}`}
              >
                <p className="truncate text-sm font-medium">{GROUP_LABEL[group]}</p>
                <p className={`text-xs tabular-nums ${sets > 0 ? 'text-accent' : ''}`}>
                  {sets > 0 ? `${setCount(sets)} set${setCount(sets) === 1 ? '' : 's'}` : 'Not yet'}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
