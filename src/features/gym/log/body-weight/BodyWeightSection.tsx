import { ChevronDown, Scale } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { useBodyWeights } from '../../data/useGymData'
import { kgToUnit } from '../../weight/weightLogic'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { RangeToggle } from '../chart/RangeToggle'
import { rangeStartMs, type TimeRange } from '../rangeLogic'
import { BodyWeightChart } from './BodyWeightChart'
import { BodyWeightForm } from './BodyWeightForm'
import { bodyWeightPoints, bodyWeightTrend, formatWeightChange, MIN_DAYS_TO_COMPARE } from './bodyWeightLogic'

/** Collapsed: just the 7-day average. Open: daily weigh-in, the 7-day average against the week before, and the chart. */
export const BodyWeightSection = () => {
  const { t } = useTranslation()
  const { unit } = useWeightPrefs()
  const weights = useBodyWeights()

  const [open, setOpen] = useState(false)
  const [range, setRange] = useState<TimeRange>('3m')

  const now = new Date()
  const entries = weights.data ?? []
  const { avgKg, changeKg } = bodyWeightTrend(entries, now)
  const from = rangeStartMs(now, range)
  const points = bodyWeightPoints(entries).filter((p) => p.time >= from)
  const format = (kg: number) => `${kgToUnit(kg, unit).toFixed(1)} ${unit}`
  const change = changeKg !== null && formatWeightChange(changeKg, unit)

  return (
    <section aria-labelledby="body-weight-heading" className="mb-6 rounded-xl bg-surface">
      <details className="group" onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl p-4 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
          <Scale className="size-6 shrink-0 text-accent" aria-hidden />
          <h2 id="body-weight-heading" className="min-w-0 flex-1 font-semibold">
            {t('progress.bodyWeight.title')}
          </h2>
          {avgKg !== null && <span className="font-semibold tabular-nums">{format(avgKg)}</span>}
          <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        {/* Mounted only while open: the chart can't measure itself inside a closed <details>. */}
        {open && (
          <div className="space-y-4 px-4 pt-2 pb-4">
            {weights.isPending && <p className="text-muted">{t('common.loading')}</p>}
            {weights.isError && (
              <p role="alert" className="text-danger">
                {t('progress.bodyWeight.loadFailed', { message: weights.error.message })}
              </p>
            )}
            {weights.data && <BodyWeightForm entries={entries} />}
            {weights.data?.length === 0 && <p className="text-sm text-muted">{t('progress.bodyWeight.empty')}</p>}
            {avgKg !== null && (
              <p className="text-sm text-muted">
                {t('progress.bodyWeight.averageHint')}{' '}
                {change ? t('progress.bodyWeight.change', { change }) : t('progress.bodyWeight.needMore', { n: MIN_DAYS_TO_COMPARE })}
              </p>
            )}
            {entries.length > 0 && <RangeToggle value={range} onChange={setRange} />}
            {entries.length > 0 && points.length === 0 && <p className="text-sm text-muted">{t('progress.bodyWeight.emptyRange')}</p>}
            {points.length > 0 && <BodyWeightChart points={points} format={format} />}
          </div>
        )}
      </details>
    </section>
  )
}
