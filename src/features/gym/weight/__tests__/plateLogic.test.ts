import { describe, expect, it } from 'vitest'
import { loadBar, PLATES } from '../plateLogic'
import { unitToKg } from '../weightLogic'

describe('loadBar', () => {
  it('32.5 kg on a 20 kg bar = 5 + 1.25 per side (the Hevy example)', () => {
    expect(loadBar(32.5, 20, PLATES.kg, 'kg')).toEqual({ perSide: [5, 1.25], loadedKg: 32.5, shortKg: 0 })
  })

  it('uses the heaviest plates first', () => {
    expect(loadBar(100, 20, PLATES.kg, 'kg').perSide).toEqual([25, 15])
  })

  it('skips plates that are switched off', () => {
    expect(loadBar(100, 20, [20, 10, 5], 'kg').perSide).toEqual([20, 20])
  })

  it('reports what it could not make', () => {
    const r = loadBar(33, 20, PLATES.kg, 'kg')
    expect(r.perSide).toEqual([5, 1.25])
    expect(r.loadedKg).toBe(32.5)
    expect(r.shortKg).toBe(0.5)
  })

  it('loads nothing when the target is the bar or less', () => {
    expect(loadBar(15, 20, PLATES.kg, 'kg')).toEqual({ perSide: [], loadedKg: 20, shortKg: 0 })
  })

  it('works in pounds: 225 lb = two 45s per side on a 45 lb bar', () => {
    const r = loadBar(unitToKg(225, 'lb'), unitToKg(45, 'lb'), PLATES.lb, 'lb')
    expect(r.perSide).toEqual([45, 45])
    expect(r.shortKg).toBe(0)
  })
})
