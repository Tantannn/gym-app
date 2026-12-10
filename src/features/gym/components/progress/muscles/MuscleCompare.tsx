import { GROUP_LABEL } from '../../../exercises/bodyRegions'
import { groupSets, heatLevels } from '../../../exercises/muscleLogic'
import type { ExerciseRef, WorkoutSet } from '../../../types'
import { HeatBodyMap } from '../../media/BodyMap'
import { useMuscleDistribution } from '../../media/useWorkoutMuscles'
import { MuscleRadar } from './MuscleRadar'

type Exercises = readonly (ExerciseRef & { readonly sets: readonly WorkoutSet[] })[]

type Props = {
  readonly current: Exercises
  /** The period before, to compare against; null = nothing to compare (all time). */
  readonly previous: Exercises | null
  /** "last 30 days", "October": names the dashed outline. */
  readonly previousLabel: string
}

const setsLabel = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

const Delta = ({ now, before }: { readonly now: number; readonly before: number }) => {
  const d = Math.round(now - before)
  if (d === 0) return <span className="text-muted">=</span>
  return <span className={d > 0 ? 'text-success' : 'text-danger'}>{d > 0 ? `▲${d}` : `▼${-d}`}</span>
}

/** Heat body map, radar of sets per group against the period before, and the same numbers as a list. */
export const MuscleCompare = ({ current, previous, previousLabel }: Props) => {
  const shares = useMuscleDistribution(current)
  const before = useMuscleDistribution(previous ?? [])
  const groups = groupSets(shares)
  const beforeGroups = previous ? groupSets(before) : null

  if (shares.length === 0) return <p className="py-4 text-center text-muted">No sets in this period.</p>

  return (
    <div className="space-y-4">
      <HeatBodyMap heat={heatLevels(shares)} />
      <MuscleRadar current={groups} previous={beforeGroups} />
      {beforeGroups && (
        <p className="flex items-center justify-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 bg-accent" /> This period
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-0 w-4 border-t-2 border-dashed border-muted" /> {previousLabel}
          </span>
        </p>
      )}
      <dl aria-label="Sets per muscle group" className="grid grid-cols-3 gap-2">
        {groups.map((g, i) => (
          <div key={g.group} className="rounded-lg bg-surface-2 px-2.5 py-2">
            <dt className="text-xs text-muted">{GROUP_LABEL[g.group]}</dt>
            <dd className="flex items-baseline justify-between gap-1 font-semibold tabular-nums">
              {setsLabel(g.sets)}
              {beforeGroups && (
                <span className="text-xs font-medium">
                  <Delta now={g.sets} before={beforeGroups[i].sets} />
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
