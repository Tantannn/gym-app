import { t } from '@/core/i18n'
import { kgToUnit, unitToKg, type WeightUnit } from './weightLogic'

/**
 * Plate and bar denominations are physical objects labelled in one unit (a 45 lb plate is not
 * "20.41 kg"), so these lists are in the unit they're sold in, not the canonical kg.
 */
export const PLATES = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25, 0.5],
  lb: [45, 35, 25, 10, 5, 2.5],
} as const satisfies Record<WeightUnit, readonly number[]>

// `label` is a getter: translated when read (at render), so it follows the current language.
const bar = (key: 'standard' | 'short' | 'ez', value: number) => ({
  get label(): string {
    return t(`settings.bars.${key}`)
  },
  value,
})

export const BARS = {
  kg: [bar('standard', 20), bar('short', 15), bar('ez', 10)],
  lb: [bar('standard', 45), bar('short', 35), bar('ez', 25)],
} as const satisfies Record<WeightUnit, readonly { readonly label: string; readonly value: number }[]>

export type BarLoad = {
  /** Plates on ONE side, heaviest first, in `unit`. */
  readonly perSide: readonly number[]
  /** Total the plates + bar actually make, in kg. */
  readonly loadedKg: number
  /** Target minus loaded, in kg (0 when exact; > 0 when the plates can't make it). */
  readonly shortKg: number
}

// Work in hundredths of the unit so 2.5 / 1.25 don't drift with floating point.
const toCents = (n: number) => Math.round(n * 100)

/**
 * Greedy heaviest-first fill of one side, which is exact for standard plate sets.
 * A target below the bar loads nothing.
 */
export const loadBar = (targetKg: number, barKg: number, plates: readonly number[], unit: WeightUnit): BarLoad => {
  let left = toCents((kgToUnit(targetKg, unit) - kgToUnit(barKg, unit)) / 2)
  const perSide: number[] = []
  for (const p of [...plates].sort((a, b) => b - a)) {
    const c = toCents(p)
    if (c <= 0) continue
    while (left >= c) {
      perSide.push(p)
      left -= c
    }
  }
  const sideUnit = perSide.reduce((a, b) => a + b, 0)
  const loadedKg = barKg + unitToKg(sideUnit * 2, unit)
  return { perSide, loadedKg, shortKg: Math.max(0, Math.round((targetKg - loadedKg) * 1000) / 1000) }
}
