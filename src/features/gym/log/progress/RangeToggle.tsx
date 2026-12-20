import { motion } from 'motion/react'
import { useId } from 'react'
import { useTranslation } from '@/core/i18n'
import { TIME_RANGE_KEYS, type TimeRange } from '../rangeLogic'
import { PILL_SPRING } from './pillMotion'

type Props = { readonly value: TimeRange; readonly onChange: (range: TimeRange) => void }

/** One-row segmented control: 7D 30D 3M 6M 1Y All. The highlight slides to the picked range. */
export const RangeToggle = ({ value, onChange }: Props) => {
  const { t } = useTranslation()

  // Unique per toggle: several sit on one page and must not share (and steal) one pill.
  const pillId = useId()

  return (
    <div role="radiogroup" aria-label={t('progress.timeRange')} className="flex rounded-lg bg-surface-2 p-0.5">
      {TIME_RANGE_KEYS.map((r) => (
        <button
          key={r}
          type="button"
          role="radio"
          aria-checked={value === r}
          aria-label={t(`progress.range.${r}`)}
          onClick={() => onChange(r)}
          className={`relative h-8 flex-1 rounded-md text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            value === r ? 'text-white' : 'text-muted hover:text-fg'
          }`}
        >
          {value === r && <motion.span layoutId={pillId} transition={PILL_SPRING} className="absolute inset-0 rounded-md bg-accent" />}
          <span className="relative">{t(`progress.rangeShort.${r}`)}</span>
        </button>
      ))}
    </div>
  )
}
