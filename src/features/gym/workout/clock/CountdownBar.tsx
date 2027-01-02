type Props = {
  /** 1 = full, 0 = time is up. */
  readonly fraction: number
  /** Layout only (height, rounding). */
  readonly className?: string
}

/** Time left as a bar. The clock ticks once a second; the 1s linear transition makes it glide between ticks. */
export const CountdownBar = ({ fraction, className = '' }: Props) => (
  <div className={`overflow-hidden bg-surface-2 ${className}`} aria-hidden>
    <div className="h-full origin-left bg-accent transition-transform duration-1000 ease-linear" style={{ transform: `scaleX(${fraction})` }} />
  </div>
)
