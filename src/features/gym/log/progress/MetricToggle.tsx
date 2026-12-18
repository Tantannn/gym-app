import { motion } from 'motion/react'
import { useId } from 'react'
import { PILL_SPRING } from './pillMotion'

type Props<T extends string> = {
  readonly label: string
  readonly options: readonly { readonly value: T; readonly label: string }[]
  readonly value: T
  readonly onChange: (value: T) => void
}

/** Chip row (Volume, Workouts, …); the blue pill slides to the picked chip. */
export const MetricToggle = <T extends string,>({ label, options, value, onChange }: Props<T>) => {
  const pillId = useId()

  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`relative h-9 rounded-full bg-surface-2 px-4 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            value === o.value ? 'text-white' : 'text-fg'
          }`}
        >
          {value === o.value && (
            <motion.span layoutId={pillId} transition={PILL_SPRING} className="absolute inset-0 rounded-full bg-accent" />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  )
}
