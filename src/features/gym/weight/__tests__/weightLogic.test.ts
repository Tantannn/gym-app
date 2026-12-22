import { describe, expect, it } from 'vitest'
import { displayWeight, entryFor, formatTotal, hasPerSide, prefsForExercise, storedWeight, type WeightPrefs } from '../weightLogic'

const kg: WeightPrefs = { unit: 'kg', barKg: 20, perSide: {}, perSideForNew: false,
  barKgByExercise: {}, platesOff: { kg: [], lb: [] } }
const lb: WeightPrefs = { unit: 'lb', barKg: 20, perSide: {}, perSideForNew: false,
  barKgByExercise: {}, platesOff: { kg: [], lb: [] } }

describe('per side', () => {
  it('20kg per side on a 20kg bar is 60kg total', () => {
    expect(storedWeight(20, 'perSide', kg)).toBe(60)
    expect(displayWeight(60, 'perSide', kg)).toBe(20)
  })

  it('never shows negative plates when total is below the bar', () => {
    expect(displayWeight(10, 'perSide', kg)).toBe(0)
  })
})

describe('lb', () => {
  it('round-trips 45 lb', () => {
    const stored = storedWeight(45, 'total', lb)
    expect(stored).toBeCloseTo(20.41, 2)
    expect(displayWeight(stored, 'total', lb)).toBe(45)
  })

  it('formats totals in the chosen unit', () => {
    expect(formatTotal(60, 'lb')).toBe('132.28')
    expect(formatTotal(60, 'kg')).toBe('60')
  })
})

describe('entryFor', () => {
  it('defaults barbell to per side, others to total, override wins', () => {
    expect(entryFor('bench-press-barbell', kg)).toBe('perSide')
    expect(entryFor('bench-press-dumbbell', kg)).toBe('total')
    expect(entryFor('bench-press-barbell', { ...kg, perSide: { 'bench-press-barbell': false } })).toBe('total')
    expect(entryFor(undefined, kg)).toBe('total')
  })
})

describe('smith machine', () => {
  const SMITH = 'overhead-press-smith-machine'

  it('can be entered per side, defaulting to total', () => {
    expect(hasPerSide(SMITH)).toBe(true)
    expect(entryFor(SMITH, kg)).toBe('total')
    expect(entryFor(SMITH, { ...kg, perSide: { [SMITH]: true } })).toBe('perSide')
  })

  it('has no bar weight unless the user sets one', () => {
    expect(prefsForExercise(kg, SMITH).barKg).toBe(0)
    expect(storedWeight(5, 'perSide', prefsForExercise(kg, SMITH))).toBe(10)
    expect(prefsForExercise({ ...kg, barKgByExercise: { [SMITH]: 7 } }, SMITH).barKg).toBe(7)
  })
})
