import { describe, expect, it } from 'vitest'
import { bodyWeightSchema, type BodyWeight } from '../types'
import { bodyWeightPoints, bodyWeightTrend, formatWeightChange } from '../log/body-weight/bodyWeightLogic'

const w = (id: string, kg: number): BodyWeight => ({ id, kg })
const now = new Date('2026-12-28T21:00:00')

describe('bodyWeightPoints', () => {
  it('sorts by day and averages the 7 days up to each one', () => {
    const points = bodyWeightPoints([w('2026-12-08', 82), w('2026-12-01', 90), w('2026-12-02', 80)])
    expect(points.map((p) => p.kg)).toEqual([90, 80, 82])
    // Dec 8 looks back to Dec 2: Dec 1 is out.
    expect(points.map((p) => p.avgKg)).toEqual([90, 85, 81])
  })
})

describe('bodyWeightTrend', () => {
  const thisWeek = [w('2026-12-28', 80), w('2026-12-25', 81), w('2026-12-22', 79)]

  it('compares the last 7 days with the 7 before', () => {
    const before = [w('2026-12-21', 81), w('2026-12-18', 82), w('2026-12-15', 80)]
    expect(bodyWeightTrend([...thisWeek, ...before], now)).toEqual({ avgKg: 80, changeKg: -1 })
  })

  it('gives no change on too few days', () => {
    expect(bodyWeightTrend([...thisWeek, w('2026-12-21', 90)], now)).toEqual({ avgKg: 80, changeKg: null })
    expect(bodyWeightTrend([], now)).toEqual({ avgKg: null, changeKg: null })
  })
})

describe('bodyWeightSchema', () => {
  it('takes only real days and possible weights', () => {
    expect(bodyWeightSchema.safeParse(w('2026-12-28', 80)).success).toBe(true)
    expect(bodyWeightSchema.safeParse(w('2026-02-31', 80)).success).toBe(false)
    expect(bodyWeightSchema.safeParse(w('today', 80)).success).toBe(false)
    expect(bodyWeightSchema.safeParse(w('2026-12-28', 8)).success).toBe(false)
  })
})

describe('formatWeightChange', () => {
  it('signs a change and never shows minus zero', () => {
    expect(formatWeightChange(0.44, 'kg')).toBe('+0.4 kg')
    expect(formatWeightChange(-1.2, 'kg')).toBe('-1.2 kg')
    expect(formatWeightChange(-0.04, 'kg')).toBe('0.0 kg')
  })
})
