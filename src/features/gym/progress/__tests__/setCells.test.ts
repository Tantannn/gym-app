import { describe, expect, it } from 'vitest'
import { setCells } from '../trackLogic'
import type { WeightPrefs } from '../../weight/weightLogic'

const prefs: WeightPrefs = { unit: 'kg', barKg: 20, perSide: {}, perSideForNew: false,
  barKgByExercise: {}, platesOff: { kg: [], lb: [] } }
const values = { weightKg: 85, reps: 5, durationSec: null, distanceM: null }

describe('setCells', () => {
  it('shows weight as entered (per side or total) and reps', () => {
    expect(setCells(values, 'weightReps', 'total', prefs)).toEqual(['85', '5'])
    expect(setCells(values, 'weightReps', 'perSide', prefs)).toEqual(['32.5', '5'])
  })

  it('marks missing targets with a dash', () => {
    expect(setCells({ ...values, weightKg: null, reps: null }, 'weightReps', 'total', prefs)).toEqual(['—', '—'])
    expect(setCells({ ...values, durationSec: 90 }, 'duration', 'total', prefs)).toEqual(['', '1:30'])
  })
})
