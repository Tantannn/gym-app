import { useTranslation } from '@/core/i18n'
import { formatTotal, type WeightUnit } from '../../weight/weightLogic'

type Props = {
  /** Plates on one side, heaviest first, in `unit`. */
  readonly plates: readonly number[]
  readonly barKg: number
  readonly unit: WeightUnit
}

const MIN_H = 44
const MAX_H = 120

/** One side of the bar, like a gym sees it: shaft with the bar weight, collar, then plates outwards. */
export const BarbellDiagram = ({ plates, barKg, unit }: Props) => {
  const { t } = useTranslation()

  const heaviest = Math.max(...plates, 1)
  // Plate height (and width a bit) grows with weight, so 25 vs 1.25 reads at a glance.
  const size = (p: number) => ({
    height: MIN_H + (MAX_H - MIN_H) * Math.sqrt(p / heaviest),
    width: p >= heaviest / 2 ? 34 : 28,
  })

  return (
    <div
      role="img"
      aria-label={
        plates.length ? t('exerciseCard.plates.eachSide', { plates: plates.join(', '), unit }) : t('exerciseCard.plates.emptyBar')
      }
      className="flex h-32 items-center justify-center"
    >
      <span className="flex h-7 w-28 items-center justify-center rounded-l bg-muted/70 text-sm font-semibold text-bg tabular-nums">
        {formatTotal(barKg, unit)}
      </span>
      <span className="h-10 w-3 bg-muted/70" aria-hidden />
      {plates.map((p, i) => (
        <span
          key={i}
          className="-ml-px flex items-center justify-center rounded-md border border-bg bg-accent text-xs font-semibold text-white tabular-nums first:ml-0.5"
          style={size(p)}
        >
          {p}
        </span>
      ))}
      <span className="h-5 w-6 rounded-r bg-muted/70" aria-hidden />
    </div>
  )
}
