import { formatTotal } from '../../../weight/weightLogic'
import { useWeightPrefs } from '../../../weight/weightPrefs'

type Props = {
  /** Null = no weight yet: the line stays (invisible) so rows don't jump when the first digit is typed. */
  readonly totalKg: number | null
  /** Grid column of the weight cell, e.g. `col-start-3`, so the caption sits under its box. */
  readonly column: string
}

/**
 * Bar total under a per-side weight box. Its own line below the row (not inside the input's cell),
 * so the input never remounts when it appears and the "done" highlight stays on the inputs only.
 */
export const PerSideTotal = ({ totalKg, column }: Props) => {
  const { unit } = useWeightPrefs()
  return (
    <span
      aria-hidden={totalKg === null}
      className={`${column} mt-1 text-center text-xs leading-none whitespace-nowrap text-muted tabular-nums ${totalKg === null ? 'invisible' : ''}`}
    >
      {totalKg === null ? '—' : `${formatTotal(totalKg, unit)} ${unit} total`}
    </span>
  )
}
