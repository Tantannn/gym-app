import { useTranslation } from '@/core/i18n'
import { groupSets } from '../../exercise/muscleLogic'
import { workoutsThisWeek } from '../calendarLogic'
import type { Workout } from '../../types'
import { BodyMap } from '../../exercise/media/BodyMap'
import { useCombinedMedia, useMuscleDistribution } from '../../exercise/media/useWorkoutMuscles'

/** Secondary muscles count half a set, so a group can hold 0.5; never show a trained group as 0. */
const setCount = (sets: number) => Math.max(1, Math.round(sets))

/** This week at a glance: how much, and which muscle groups got work (and which didn't yet). */
export const WeekSummary = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { t } = useTranslation()

  const week = workoutsThisWeek(workouts, new Date())
  const exercises = week.flatMap((w) => w.exercises)
  const media = useCombinedMedia(exercises)
  const groups = groupSets(useMuscleDistribution(exercises))

  return (
    <div className="space-y-3 rounded-xl bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-semibold">{t('history.week.title')}</h3>
        <p className="text-sm text-muted tabular-nums">{t('history.week.workouts', { count: week.length })}</p>
      </div>
      {week.length === 0 ? (
        <p className="py-2 text-sm text-muted">{t('history.week.empty')}</p>
      ) : (
        <div className="flex items-center gap-3">
          <BodyMap media={media} size="sm" />
          <ul aria-label={t('history.week.musclesAria')} className="grid flex-1 grid-cols-3 gap-1.5">
            {groups.map(({ group, sets }) => (
              <li
                key={group}
                className={`rounded-lg px-2 py-1.5 ${sets > 0 ? 'bg-accent/15' : 'bg-surface-2 text-muted'}`}
              >
                <p className="truncate text-sm font-medium">{t(`progress.group.${group}`)}</p>
                <p className={`text-xs tabular-nums ${sets > 0 ? 'text-accent' : ''}`}>
                  {sets > 0 ? t('history.week.sets', { count: setCount(sets) }) : t('history.week.notYet')}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
