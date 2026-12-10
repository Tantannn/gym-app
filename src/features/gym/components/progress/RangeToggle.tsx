import { TIME_RANGE_KEYS, TIME_RANGES, type TimeRange } from '../../progress/rangeLogic'

type Props = { readonly value: TimeRange; readonly onChange: (range: TimeRange) => void }

/** One-row segmented control: 7D 30D 3M 6M 1Y All. */
export const RangeToggle = ({ value, onChange }: Props) => (
  <div role="radiogroup" aria-label="Time range" className="flex rounded-lg bg-surface-2 p-0.5">
    {TIME_RANGE_KEYS.map((r) => (
      <button
        key={r}
        type="button"
        role="radio"
        aria-checked={value === r}
        aria-label={TIME_RANGES[r].label}
        onClick={() => onChange(r)}
        className={`h-8 flex-1 rounded-md text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          value === r ? 'bg-accent text-white' : 'text-muted'
        }`}
      >
        {TIME_RANGES[r].short}
      </button>
    ))}
  </div>
)
