import { displayWeight, formatTotal, prefsForExercise, type WeightEntry } from '../../../../weight/weightLogic'
import { useWeightPrefs } from '../../../../weight/weightPrefs'

type Props = {
  /** Null = no weight yet: nothing shows. */
  readonly totalKg: number | null
  /** What the box holds; the caption shows the other one. */
  readonly entry: WeightEntry
  readonly exerciseId: string | undefined
}

/**
 * Barbell/dumbbell caption inside the bottom of the weight box: the total when you type per side, per side
 * when you type the total. No unit, the column header has it; the cell is too narrow for "kg total".
 */
export const PerSideTotal = ({ totalKg, entry, exerciseId }: Props) => {
  const prefs = prefsForExercise(useWeightPrefs(), exerciseId)
  if (totalKg === null) return null
  const text =
    entry === 'perSide' ? `${formatTotal(totalKg, prefs.unit)} total` : `${displayWeight(totalKg, 'perSide', prefs)}/side`
  return (
    <span className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[10px] leading-none font-normal whitespace-nowrap text-muted tabular-nums">
      {text}
    </span>
  )
}
