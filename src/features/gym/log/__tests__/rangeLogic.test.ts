import { describe, expect, it } from 'vitest'
import { inPreviousRange, inRange, rangeStartMs, rangeStats, rangeTotals } from '../rangeLogic'
import type { Workout } from '../../types'

/** Item i, or throw: a missing item fails the test instead of passing through `?.`. */
const nth = <T,>(xs: readonly T[], i: number): T => {
  const v = xs[i]
  if (v === undefined) throw new Error(`no item ${i}`)
  return v
}

const w = (startedAt: string, durationSec = 600): Workout => ({
  id: startedAt,
  name: 'w',
  routineId: null,
  dayId: null,
  startedAt,
  pausedAt: null,
  pausedSec: 0,
  finishedAt: startedAt,
  durationSec,
  exercises: [{ id: 'e', name: 'Bench', restSec: 90, sets: [{ id: 's', weightKg: 100, reps: 5, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true }] }],
})

const now = new Date('2026-12-09T12:00:00') // Wednesday
const h = [w('2026-12-09T08:00:00'), w('2026-12-03T00:30:00'), w('2026-12-02T23:00:00'), w('2026-06-15T10:00:00'), w('2025-03-01T10:00:00')]

describe('rangeStartMs / inRange', () => {
  it('counts today as day 1 and starts at local midnight', () => {
    expect(rangeStartMs(now, '7d')).toBe(new Date('2026-12-03T00:00:00').getTime())
    expect(inRange(h, now, '7d')).toHaveLength(2)
  })

  it('all time has no start', () => {
    expect(inRange(h, now, 'all')).toHaveLength(5)
  })
})

describe('rangeTotals', () => {
  it('7 days: one bar per day, empty days included', () => {
    const t = rangeTotals(h, now, '7d')
    expect(t).toHaveLength(7)
    expect(t.map((x) => x.workouts)).toEqual([1, 0, 0, 0, 0, 0, 1])
    expect(t[6]?.volumeKg).toBe(500)
  })

  it('6 months: whole Monday weeks', () => {
    const t = rangeTotals(h, now, '6m')
    expect(t.every((x) => new Date(x.time).getDay() === 1)).toBe(true)
    expect(t.at(-1)?.workouts).toBe(1)
    expect(t.at(-2)?.workouts).toBe(2)
    expect(t.reduce((a, x) => a + x.workouts, 0)).toBe(4)
  })

  it('all time: months from the first workout to now', () => {
    const t = rangeTotals(h, now, 'all')
    expect(new Date(nth(t, 0).time)).toEqual(new Date(2025, 2, 1))
    expect(t).toHaveLength(22) // Mar 2025 .. Dec 2026
    expect(t.at(-1)?.workouts).toBe(3)
  })

  it('a long range does not pad empty months before the first workout', () => {
    expect(rangeTotals([w('2026-11-20T10:00:00')], now, '1y')).toHaveLength(2)
    expect(rangeTotals([], now, 'all')).toHaveLength(1)
  })
})

describe('rangeStats', () => {
  it('sums and averages per bucket', () => {
    expect(rangeStats(rangeTotals(h, now, '7d'))).toEqual({ workouts: 2, volumeKg: 1000, durationSec: 1200, avgPerBucket: 0.3 })
  })
})

describe('inPreviousRange', () => {
  it('takes the same number of days right before the range', () => {
    // 7d = Dec 3..9; previous = Nov 26..Dec 2 (Dec 2 23:00 is in it, Dec 3 00:30 is not).
    expect(inPreviousRange(h, now, '7d')?.map((x) => x.startedAt)).toEqual(['2026-12-02T23:00:00'])
    expect(inPreviousRange(h, now, 'all')).toBeNull()
  })
})
