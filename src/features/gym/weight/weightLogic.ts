import { formatNumber } from '@/core/i18n'
import { EXERCISE_LIBRARY } from '../exercise/exerciseLibrary'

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
  /** Per-exercise bar (EZ curl 10 kg); exercises without one use `barKg`. Key = exerciseId. */
  readonly barKgByExercise: Readonly<Record<string, number>>
  /** Plates the user doesn't have, per unit (in that unit); everything else in PLATES is available. */
  readonly platesOff: Readonly<Record<WeightUnit, readonly number[]>>
}

const round2 = (n: number) => Math.round(n * 100) / 100

export const kgToUnit = (kg: number, unit: WeightUnit): number => (unit === 'kg' ? kg : kg / KG_PER_LB)
export const unitToKg = (value: number, unit: WeightUnit): number => (unit === 'kg' ? value : value * KG_PER_LB)

const equipmentOf = (exerciseId: string | undefined) =>
  exerciseId === undefined ? undefined : EXERCISE_LIBRARY.find((e) => e.id === exerciseId)?.equipment

export const isBarbell = (exerciseId: string | undefined): boolean => equipmentOf(exerciseId) === 'barbell'

/** Smith machine lifts: plates load on each side of a bar the rails counterbalance. */
export const isSmith = (exerciseId: string | undefined): boolean => exerciseId?.includes('smith') === true

/** Exercises where the user can pick the bar weight: barbells and Smith machines. */
export const hasBar = (exerciseId: string | undefined): boolean => isBarbell(exerciseId) || isSmith(exerciseId)

/** Machines with one plate-loaded arm per side: total = 2 x side, no bar. */
const TWO_ARM_MACHINES: ReadonlySet<string> = new Set(['seated-row-machine', 'seated-row-wide-grip-machine', 'high-row-machine'])
const isTwoArmMachine = (exerciseId: string | undefined): boolean => exerciseId !== undefined && TWO_ARM_MACHINES.has(exerciseId)

/**
 * Who can enter weight per side: barbells and Smith machines (plates on one side, total = 2 x side + bar)
 * and dumbbells or two-arm machines (one dumbbell / arm, total = 2 x it; no bar). Everything else is always the total.
 */
export const hasPerSide = (exerciseId: string | undefined): boolean => {
  const eq = equipmentOf(exerciseId)
  return eq === 'barbell' || eq === 'dumbbell' || isSmith(exerciseId) || isTwoArmMachine(exerciseId)
}

/**
 * Barbells default to per side; dumbbells and machines to total (stored weights are totals, so flipping their
 * default would halve how existing history reads). The user's toggle overrides either.
 */
export const entryFor = (exerciseId: string | undefined, prefs: WeightPrefs): WeightEntry => {
  if (!exerciseId || !hasPerSide(exerciseId)) return 'total'
  return (prefs.perSide[exerciseId] ?? isBarbell(exerciseId)) ? 'perSide' : 'total'
}

/**
 * Overrides after adding exercises: with `perSideForNew` on, each added barbell exercise that has no
 * choice of its own yet is pinned per side. Barbells only: a squat choice must not flip new dumbbell
 * curls. Off: nothing pinned, built-in defaults apply. Null = no change.
 */
export const perSideAfterAdding = (
  prefs: Pick<WeightPrefs, 'perSide' | 'perSideForNew'>,
  exerciseIds: readonly string[],
): Record<string, boolean> | null => {
  if (!prefs.perSideForNew) return null
  const fresh = exerciseIds.filter((id) => isBarbell(id) && prefs.perSide[id] === undefined)
  if (fresh.length === 0) return null
  return { ...prefs.perSide, ...Object.fromEntries(fresh.map((id) => [id, true])) }
}

/** Prefs as one exercise sees them: its own bar (0 for dumbbells and two-arm machines), else the default. Feed this to the weight maths. */
export const prefsForExercise = (prefs: WeightPrefs, exerciseId: string | undefined): WeightPrefs => {
  // A dumbbell pair or two-arm machine has no bar: per side is simply half the total.
  if (equipmentOf(exerciseId) === 'dumbbell' || isTwoArmMachine(exerciseId)) return { ...prefs, barKg: 0 }
  const own = exerciseId === undefined ? undefined : prefs.barKgByExercise[exerciseId]
  if (own !== undefined) return { ...prefs, barKg: own }
  // The Smith bar is counterbalanced: no bar weight unless the user sets one.
  return isSmith(exerciseId) ? { ...prefs, barKg: 0 } : prefs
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

/** Total kg as a label in the user's unit, e.g. "132.3" or "1,480". */
export const formatTotal = (totalKg: number, unit: WeightUnit): string => formatNumber(round2(kgToUnit(totalKg, unit)))

/** The same for an input's value: no commas, so it parses back. */
export const totalInputText = (totalKg: number, unit: WeightUnit): string => String(round2(kgToUnit(totalKg, unit)))
