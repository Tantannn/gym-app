import { describe, expect, it } from 'vitest'
import { DEFAULT_BAR_KG, entryFor, type WeightPrefs } from '../weightLogic'

const prefs = (perSide: Record<string, boolean>): WeightPrefs => ({
  unit: 'kg',
  barKg: DEFAULT_BAR_KG,
  perSide,
  perSideForNew: true,
  platesOff: { kg: [], lb: [] },
})

describe('entryFor', () => {
  it('defaults barbells to per side and respects the toggle', () => {
    expect(entryFor('squat-barbell', prefs({}))).toBe('perSide')
    expect(entryFor('squat-barbell', prefs({ 'squat-barbell': false }))).toBe('total')
  })

  it('ignores a stored per-side choice on non-barbell exercises', () => {
    expect(entryFor('lat-pulldown-cable', prefs({ 'lat-pulldown-cable': true }))).toBe('total')
    expect(entryFor(undefined, prefs({}))).toBe('total')
  })
})
