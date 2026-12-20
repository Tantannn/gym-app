import { useTranslation } from '@/core/i18n'
import { BARS } from '../../weight/plateLogic'
import { formatTotal, unitToKg, type WeightUnit } from '../../weight/weightLogic'
import { CHIP } from '../styles'
import { AnchoredPopover } from './AnchoredPopover'

type Props = {
  readonly name: string
  readonly unit: WeightUnit
  /** The bar this exercise uses (its own, or the default). */
  readonly barKg: number
  /** The global default from Profile, offered as "Default". */
  readonly defaultBarKg: number
  /** True when the exercise has its own bar (not following the default). */
  readonly custom: boolean
  /** null = follow the default again. */
  readonly onChange: (barKg: number | null) => void
}

const OPTION = 'h-9 w-full rounded-lg px-3 text-left text-sm tabular-nums'

/** "+ 20 kg bar", the right half of the Per side chip: each barbell exercise remembers its own bar (EZ curl 10, squat 20). */
export const BarChip = ({ name, unit, barKg, defaultBarKg, custom, onChange }: Props) => {
  const { t } = useTranslation()

  return (
    <AnchoredPopover
      label={t('exerciseCard.bar.label', { name, weight: formatTotal(barKg, unit), unit })}
      trigger={t('exerciseCard.bar.chip', { weight: formatTotal(barKg, unit), unit })}
      triggerClassName={`${CHIP} rounded-l-none border-l border-line bg-accent/15 text-accent`}
    >
      {(close) => (
        <div className="w-56 space-y-1 p-2">
          <p className="px-1 pb-1 text-xs font-semibold text-muted uppercase">{t('exerciseCard.bar.title')}</p>
          {BARS[unit].map((b) => {
            const kg = unitToKg(b.value, unit)
            const active = custom && Math.abs(barKg - kg) < 0.01
            return (
              <button
                key={b.value}
                type="button"
                {...close}
                aria-pressed={active}
                onClick={() => onChange(kg)}
                className={`${OPTION} ${active ? 'bg-accent text-white' : 'hover:bg-surface-2'}`}
              >
                {b.label} · {b.value} {unit}
              </button>
            )
          })}
          <button
            type="button"
            {...close}
            aria-pressed={!custom}
            onClick={() => onChange(null)}
            className={`${OPTION} ${!custom ? 'bg-accent text-white' : 'text-muted hover:bg-surface-2'}`}
          >
            {t('exerciseCard.bar.default', { weight: formatTotal(defaultBarKg, unit), unit })}
          </button>
        </div>
      )}
    </AnchoredPopover>
  )
}
