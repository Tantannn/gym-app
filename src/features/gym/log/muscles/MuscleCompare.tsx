import { ChevronRight } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { REGION_GROUP } from '../../exercise/bodyRegions'
import { groupSets, heatLevels, type MuscleShare } from '../../exercise/muscleLogic'
import type { ExerciseRef, WorkoutSet } from '../../types'
import { HeatBodyMap, HeatLegend } from '../../exercise/media/BodyMap'
import { useMuscleDistribution } from '../../exercise/media/useWorkoutMuscles'
import { MuscleRadar } from './MuscleRadar'

type Exercises = readonly (ExerciseRef & { readonly sets: readonly WorkoutSet[] })[]

type Props = {
  readonly current: Exercises
  /** The period before, to compare against; null = nothing to compare (all time). */
  readonly previous: Exercises | null
  /** "last 30 days", "October": names the dashed outline. */
  readonly previousLabel: string
  /** Length of the period in weeks, for the per-week body-map shades. */
  readonly weeks: number
}

const setsLabel = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

const Delta = ({ now, before }: { readonly now: number; readonly before: number }) => {
  const d = Math.round(now - before)
  if (d === 0) return <span className="text-muted">=</span>
  return <span className={d > 0 ? 'text-success' : 'text-danger'}>{d > 0 ? `▲${d}` : `▼${-d}`}</span>
}

const setsOf = (shares: readonly MuscleShare[], region: MuscleShare['region']) =>
  shares.find((s) => s.region === region)?.sets ?? 0

/** Heat body map, radar of sets per group against the period before, and per-group lists that open to muscles. */
export const MuscleCompare = ({ current, previous, previousLabel, weeks }: Props) => {
  const { t } = useTranslation()
  const shares = useMuscleDistribution(current)
  const before = useMuscleDistribution(previous ?? [])

  const groups = groupSets(shares)
  const beforeGroups = previous ? groupSets(before) : null

  if (shares.length === 0) return <p className="py-4 text-center text-muted">{t('progress.noSetsInPeriod')}</p>

  return (
    <div className="space-y-4">
      <HeatBodyMap heat={heatLevels(shares, weeks)} />
      <HeatLegend />
      <MuscleRadar current={groups} previous={beforeGroups} />
      {beforeGroups && (
        <p className="flex items-center justify-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 bg-accent" /> {t('progress.thisPeriod')}
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-0 w-4 border-t-2 border-dashed border-muted" /> {previousLabel}
          </span>
        </p>
      )}
      <ul aria-label={t('progress.setsPerGroup')} className="divide-y divide-line overflow-hidden rounded-lg bg-surface-2">
        {groups.map((g, i) => {
          const muscles = shares.filter((s) => REGION_GROUP[s.region] === g.group)
          return (
            <li key={g.group}>
              <details className="group">
                <summary className="flex h-11 cursor-pointer list-none items-center gap-2 px-3 hover:bg-line/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="size-4 text-muted transition-transform group-open:rotate-90" aria-hidden />
                  <span className="flex-1 font-medium">{t(`progress.group.${g.group}`)}</span>
                  <span className="font-semibold tabular-nums">{setsLabel(g.sets)}</span>
                  {beforeGroups && (
                    <span className="w-9 text-right text-xs font-medium">
                      <Delta now={g.sets} before={beforeGroups[i]?.sets ?? 0} />
                    </span>
                  )}
                </summary>
                {muscles.length === 0 ? (
                  <p className="pb-2 pl-9 text-sm text-muted">{t('progress.notTrained')}</p>
                ) : (
                  <ul className="pr-3 pb-2 pl-9">
                    {muscles.map((m) => (
                      <li key={m.region} className="flex items-center gap-2 py-1 text-sm">
                        <span className="flex-1 text-muted">{t(`picker.region.${m.region}`)}</span>
                        <span className="tabular-nums">{setsLabel(m.sets)}</span>
                        {beforeGroups && (
                          <span className="w-9 text-right text-xs">
                            <Delta now={m.sets} before={setsOf(before, m.region)} />
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </details>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
