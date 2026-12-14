import { changeVs, type MonthTotals } from '../../../progress/monthLogic'
import { useWeightPrefs } from '../../../weight/weightPrefs'
import { formatMetric } from '../../log/progress/formatMetric'

type Props = { readonly totals: MonthTotals; readonly previous: MonthTotals }

const STATS = [
  { key: 'workouts', label: 'Workouts' },
  { key: 'activeDays', label: 'Active days' },
  { key: 'sets', label: 'Sets' },
  { key: 'prs', label: 'PRs' },
  { key: 'volumeKg', label: 'Volume' },
] as const satisfies readonly { key: keyof MonthTotals; label: string }[]

/** The month's totals, each with its change against last month. */
export const MonthStats = ({ totals, previous }: Props) => {
  const { unit } = useWeightPrefs()
  const show = (key: keyof MonthTotals, v: number) => (key === 'volumeKg' ? formatMetric('weight', v, unit) : String(v))

  return (
    <dl className="grid grid-cols-2 gap-2">
      {STATS.map(({ key, label }) => {
        const change = changeVs(totals[key], previous[key])
        return (
          <div key={key} className={`rounded-xl bg-surface px-3 py-2.5 ${key === 'volumeKg' ? 'col-span-2' : ''}`}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold tabular-nums">{show(key, totals[key])}</span>
              {change !== null && change !== 0 && (
                <span className={`text-sm font-medium tabular-nums ${change > 0 ? 'text-success' : 'text-danger'}`}>
                  {change > 0 ? '▲' : '▼'} {show(key, Math.abs(change))}
                  <span className="sr-only"> vs last month</span>
                </span>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
