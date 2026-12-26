import { describe, expect, it } from 'vitest'
import { DEFAULT_BAR_KG, entryFor, prefsForExercise, type WeightPrefs } from '../weightLogic'

const prefs = (perSide: Record<string, boolean>): WeightPrefs => ({
  unit: 'kg',
  barKg: DEFAULT_BAR_KG,
  perSide,
  perSideForNew: true,
  barKgByExercise: {},
  platesOff: { kg: [], lb: [] },
})

describe('entryFor', () => {
  it('defaults barbells to per side and respects the toggle', () => {
    expect(entryFor('squat-barbell', prefs({}))).toBe('perSide')
    expect(entryFor('squat-barbell', prefs({ 'squat-barbell': false }))).toBe('total')
  })

  it('offers dumbbells per side as opt-in, with no bar in the maths', () => {
    expect(entryFor('bench-press-dumbbell', prefs({}))).toBe('total')
    expect(entryFor('bench-press-dumbbell', prefs({ 'bench-press-dumbbell': true }))).toBe('perSide')
    expect(prefsForExercise(prefs({}), 'bench-press-dumbbell').barKg).toBe(0)
  })

  it('offers two-arm row machines per side as opt-in, with no bar', () => {
    for (const id of ['seated-row-machine', 'seated-row-wide-grip-machine', 'high-row-machine']) {
      expect(entryFor(id, prefs({}))).toBe('total')
      expect(entryFor(id, prefs({ [id]: true }))).toBe('perSide')
      expect(prefsForExercise(prefs({}), id).barKg).toBe(0)
    }
    expect(entryFor('t-bar-row-machine', prefs({ 't-bar-row-machine': true }))).toBe('total')
  })

  it('ignores a stored per-side choice on exercises without a bar or dumbbells', () => {
    expect(entryFor('lat-pulldown-cable', prefs({ 'lat-pulldown-cable': true }))).toBe('total')
    expect(entryFor(undefined, prefs({}))).toBe('total')
  })
})

describe('prefsForExercise', () => {
  it("uses the exercise's own bar, else the default", () => {
    const p = { ...prefs({}), barKgByExercise: { 'ez-bar-curl': 10 } }
    expect(prefsForExercise(p, 'ez-bar-curl').barKg).toBe(10)
    expect(prefsForExercise(p, 'squat-barbell').barKg).toBe(DEFAULT_BAR_KG)
    expect(prefsForExercise(p, undefined).barKg).toBe(DEFAULT_BAR_KG)
  })
})
