import { EXERCISE_LIBRARY } from '../exercises/exerciseLibrary'

// Storage is always the TOTAL load in kg. Unit and per-side entry exist only at input/display.
export const KG_PER_LB = 0.45359237
export const DEFAULT_BAR_KG = 20

export type WeightUnit = 'kg' | 'lb'
export type WeightEntry = 'total' | 'perSide'

export type WeightPrefs = {
  readonly unit: WeightUnit
  readonly barKg: number
  /** Per-exercise override of the per-side default; key = exerciseId. */
  readonly perSide: Readonly<Record<string, boolean>>
  /** The last per-side choice; when on, exercises added later start per side. */
  readonly perSideForNew: boolean
  /** Plates the user doesn't have, per unit (in that unit); everything else in PLATES is available. */
  readonly platesOff: Readonly<Record<WeightUnit, readonly number[]>>
}

const round2 = (n: number) => Math.round(n * 100) / 100

export const kgToUnit = (kg: number, unit: WeightUnit): number => (unit === 'kg' ? kg : kg / KG_PER_LB)
export const unitToKg = (value: number, unit: WeightUnit): number => (unit === 'kg' ? value : value * KG_PER_LB)

export const isBarbell = (exerciseId: string | undefined): boolean =>
  exerciseId !== undefined && EXERCISE_LIBRARY.some((e) => e.id === exerciseId && e.equipment === 'barbell')

/**
 * Per side means plates on one side of a bar (total = 2 x side + bar), so only barbells offer it:
 * on by default, the user's toggle overrides. Everything else is always the total.
 */
export const entryFor = (exerciseId: string | undefined, prefs: WeightPrefs): WeightEntry => {
  if (!exerciseId || !isBarbell(exerciseId)) return 'total'
  return (prefs.perSide[exerciseId] ?? true) ? 'perSide' : 'total'
}

/**
 * Overrides after adding exercises: with `perSideForNew` on, each added exercise that has no choice
 * of its own yet is pinned per side. Off: nothing pinned, built-in defaults apply. Null = no change.
 */
export const perSideAfterAdding = (
  prefs: Pick<WeightPrefs, 'perSide' | 'perSideForNew'>,
  exerciseIds: readonly string[],
): Record<string, boolean> | null => {
  if (!prefs.perSideForNew) return null
  const fresh = exerciseIds.filter((id) => prefs.perSide[id] === undefined)
  if (fresh.length === 0) return null
  return { ...prefs.perSide, ...Object.fromEntries(fresh.map((id) => [id, true])) }
}

/** Stored total kg -> the number shown in the field (plates on one side when per-side). */
export const displayWeight = (totalKg: number, entry: WeightEntry, prefs: WeightPrefs): number => {
  const kg = entry === 'perSide' ? Math.max(0, (totalKg - prefs.barKg) / 2) : totalKg
  return round2(kgToUnit(kg, prefs.unit))
}

/** Typed number -> stored total kg. Per side: both sides + the bar. */
export const storedWeight = (typed: number, entry: WeightEntry, prefs: WeightPrefs): number => {
  const kg = unitToKg(typed, prefs.unit)
  return entry === 'perSide' ? kg * 2 + prefs.barKg : kg
}

/** Total kg as a label in the user's unit, e.g. "132.3". */
export const formatTotal = (totalKg: number, unit: WeightUnit): string => String(round2(kgToUnit(totalKg, unit)))
