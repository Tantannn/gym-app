import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { useBackHandler } from '@/core/backButton'
import { useLanguage, useTranslation } from '@/core/i18n'
import { useWorkouts } from '../../data/useGymData'
import { monthKey, monthLabel, monthReport, monthStart, shiftMonth, workoutsInMonth, type MonthKey } from '../../log/monthLogic'
import { MuscleCompare } from '../../log/muscles/MuscleCompare'
import { MonthStats } from './MonthStats'

type Props = {
  readonly month: MonthKey
  readonly onMonth: (month: MonthKey) => void
  readonly onBack: () => void
}

const ICON_BUTTON =
  'flex size-11 items-center justify-center rounded-full hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-30'

/** One month at a glance: totals vs last month, most-trained exercises, and where the work went. */
export const MonthReport = ({ month, onMonth, onBack }: Props) => {
  const { t } = useTranslation()
  const lang = useLanguage()
  useBackHandler(onBack)
  const workouts = useWorkouts()

  const isCurrent = month === monthKey(new Date())

  const body = (() => {
    if (workouts.isPending) return <p className="py-16 text-center text-muted">{t('common.loading')}</p>
    if (workouts.isError)
      return (
        <p role="alert" className="rounded-xl bg-surface p-4 text-danger">
          {t('history.loadError', { message: workouts.error.message })}
        </p>
      )
    const report = monthReport(workouts.data, month)
    if (report.totals.workouts === 0)
      return <p className="rounded-xl bg-surface py-12 text-center text-muted">{t('history.report.empty', { month: monthLabel(month, lang) })}</p>
    const exercises = (key: MonthKey) => workoutsInMonth(workouts.data, key).flatMap((w) => w.exercises)
    const previous = shiftMonth(month, -1)
    const start = monthStart(month)
    const weeks = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate() / 7
    return (
      <>
        <MonthStats totals={report.totals} previous={report.previous} />
        <section aria-labelledby="top-exercises-heading" className="space-y-2">
          <h2 id="top-exercises-heading" className="text-lg font-semibold">
            {t('history.report.mostTrained')}
          </h2>
          <ol className="space-y-1.5">
            {report.topExercises.map((e, i) => (
              <li key={e.name} className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
                <span className="w-5 text-center font-bold text-accent">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">{e.name}</span>
                <span className="text-sm text-muted tabular-nums">{t('history.report.exerciseSets', { n: e.sets })}</span>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="month-muscles-heading" className="space-y-2">
          <h2 id="month-muscles-heading" className="text-lg font-semibold">
            {t('history.report.muscleDistribution')}
          </h2>
          <div className="rounded-xl bg-surface p-4">
            <MuscleCompare current={exercises(month)} previous={exercises(previous)} previousLabel={monthLabel(previous, lang)} weeks={weeks} />
          </div>
        </section>
      </>
    )
  })()

  return (
    <div className="space-y-5 pb-8">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-2 border-b border-line bg-bg px-2 py-1">
        <button type="button" onClick={onBack} aria-label={t('history.back')} className={ICON_BUTTON}>
          <ArrowLeft className="size-6" aria-hidden />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-center font-medium">{t('history.report.title')}</h1>
        <span className="size-11" aria-hidden />
      </header>

      <div className="flex items-center justify-between">
        <button type="button" onClick={() => onMonth(shiftMonth(month, -1))} aria-label={t('history.report.previousMonth')} className={ICON_BUTTON}>
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <p aria-live="polite" className="text-2xl font-bold tracking-tight">
          {monthLabel(month, lang)}
        </p>
        <button
          type="button"
          onClick={() => onMonth(shiftMonth(month, 1))}
          disabled={isCurrent}
          aria-label={t('history.report.nextMonth')}
          className={ICON_BUTTON}
        >
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>

      {body}
    </div>
  )
}
