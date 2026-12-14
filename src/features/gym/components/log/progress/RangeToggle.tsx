import { motion } from 'motion/react'
import { useId } from 'react'
import { TIME_RANGE_KEYS, TIME_RANGES, type TimeRange } from '../../../progress/rangeLogic'
import { PILL_SPRING } from './pillMotion'

type Props = { readonly value: TimeRange; readonly onChange: (range: TimeRange) => void }

/** One-row segmented control: 7D 30D 3M 6M 1Y All. The highlight slides to the picked range. */
export const RangeToggle = ({ value, onChange }: Props) => {
  // Unique per toggle: several sit on one page and must not share (and steal) one pill.
  const pillId = useId()
  return (
    <div role="radiogroup" aria-label="Time range" className="flex rounded-lg bg-surface-2 p-0.5">
      {TIME_RANGE_KEYS.map((r) => (
        <button
          key={r}
          type="button"
          role="radio"
          aria-checked={value === r}
          aria-label={TIME_RANGES[r].label}
          onClick={() => onChange(r)}
          className={`relative h-8 flex-1 rounded-md text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            value === r ? 'text-white' : 'text-muted hover:text-fg'
          }`}
        >
          {value === r && <motion.span layoutId={pillId} transition={PILL_SPRING} className="absolute inset-0 rounded-md bg-accent" />}
          <span className="relative">{TIME_RANGES[r].short}</span>
        </button>
      ))}
    </div>
  )
}
