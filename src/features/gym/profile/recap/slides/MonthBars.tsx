import { motion } from 'motion/react'

type Props = {
  readonly months: readonly { readonly label: string; readonly count: number }[]
  /** Index of the month to stand out. */
  readonly highlight: number
}

/** Twelve bars, one per month, growing from the bottom. */
export const MonthBars = ({ months, highlight }: Props) => {
  const max = Math.max(1, ...months.map((m) => m.count))

  return (
    <ol className="flex w-full items-end gap-1.5">
      {months.map((m, i) => (
        <li key={i} className="flex flex-1 flex-col items-center gap-1 text-xs tabular-nums">
          <span className={i === highlight ? 'font-bold' : 'text-fg/70'}>{m.count}</span>
          <span className="flex h-36 w-full items-end">
            <motion.span
              className={`w-full origin-bottom rounded-t-md ${i === highlight ? 'bg-success' : 'bg-fg/25'}`}
              style={{ height: `${(m.count / max) * 100}%` }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.8 + i * 0.05, duration: 0.5, ease: 'easeOut' }}
            />
          </span>
          <span>{m.label}</span>
        </li>
      ))}
    </ol>
  )
}
