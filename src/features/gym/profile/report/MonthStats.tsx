import { formatNumber, useTranslation } from '@/core/i18n'
import { changeVs, type MonthTotals } from './monthLogic'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { formatMetric } from '../../log/chart/formatMetric'

type Props = { readonly totals: MonthTotals; readonly previous: MonthTotals }

/** Labels are `history.monthStats.<key>`. */
const STATS = ['workouts', 'activeDays', 'sets', 'prs', 'volumeKg'] as const satisfies readonly (keyof MonthTotals)[]

/** The month's totals, each with its change against last month. */
export const MonthStats = ({ totals, previous }: Props) => {
  const { t } = useTranslation()
  const { unit } = useWeightPrefs()

  const show = (key: keyof MonthTotals, v: number) => (key === 'volumeKg' ? formatMetric('weight', v, unit) : formatNumber(v))

  return (
    <dl className="grid grid-cols-2 gap-2">
      {STATS.map((key) => {
        const change = changeVs(totals[key], previous[key])
        return (
          <div key={key} className={`rounded-xl bg-surface px-3 py-2.5 ${key === 'volumeKg' ? 'col-span-2' : ''}`}>
            <dt className="text-xs text-muted">{t(`history.monthStats.${key}`)}</dt>
            <dd className="flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold tabular-nums">{show(key, totals[key])}</span>
              {change !== null && change !== 0 && (
                <span className={`text-sm font-medium tabular-nums ${change > 0 ? 'text-success' : 'text-danger'}`}>
                  {change > 0 ? '▲' : '▼'} {show(key, Math.abs(change))}
                  <span className="sr-only">{t('history.report.vsLastMonth')}</span>
                </span>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
