import { displayWeight, formatTotal, prefsForExercise, type WeightEntry } from '../../../weight/weightLogic'
import { useWeightPrefs } from '../../../weight/weightPrefs'

type Props = {
  /** Null = no weight yet: the line stays (invisible) so rows don't jump when the first digit is typed. */
  readonly totalKg: number | null
  /** What the box holds; the caption shows the other one. */
  readonly entry: WeightEntry
  readonly exerciseId: string | undefined
  /** Grid column of the weight cell, e.g. `col-start-3`, so the caption sits under its box. */
  readonly column: string
}

/**
 * Barbell/dumbbell caption under the weight box: the total when you type per side, per side when you type the
 * total. Its own line below the row (not inside the input's cell), so the input never remounts.
 */
export const PerSideTotal = ({ totalKg, entry, exerciseId, column }: Props) => {
  const prefs = prefsForExercise(useWeightPrefs(), exerciseId)
  const { unit } = prefs
  const text =
    totalKg === null
      ? '—'
      : entry === 'perSide'
        ? `${formatTotal(totalKg, unit)} ${unit} total`
        : `${displayWeight(totalKg, 'perSide', prefs)} ${unit}/side`
  return (
    <span
      aria-hidden={totalKg === null}
      className={`${column} mt-1 text-center text-xs leading-none whitespace-nowrap text-muted tabular-nums ${totalKg === null ? 'invisible' : ''}`}
    >
      {text}
    </span>
  )
}
