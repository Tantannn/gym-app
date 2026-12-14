import { prefsForExercise, type WeightPrefs } from '../../../../weight/weightLogic'
import { setExerciseBar } from '../../../../weight/weightPrefs'

export type BarProps = {
  readonly unit: WeightPrefs['unit']
  readonly barKg: number
  readonly defaultBarKg: number
  readonly custom: boolean
  readonly onChange: (barKg: number | null) => void
}

/** BarChip inputs for one exercise, shared by the live/history card and the day editor. */
export const barProps = (exerciseId: string, prefs: WeightPrefs): BarProps => ({
  unit: prefs.unit,
  barKg: prefsForExercise(prefs, exerciseId).barKg,
  defaultBarKg: prefs.barKg,
  custom: prefs.barKgByExercise[exerciseId] !== undefined,
  onChange: (kg) => setExerciseBar(exerciseId, kg),
})
