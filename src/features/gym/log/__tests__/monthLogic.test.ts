import { describe, expect, it } from 'vitest'
import type { Workout } from '../../types'
import { changeVs, monthKey, monthReport, MONTH_KEY_PATTERN, shiftMonth } from '../../profile/report/monthLogic'

const set = (id: string, weightKg: number, isDone = true) => ({ id, weightKg, reps: 5, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone })

const w = (startedAt: string, name: string, sets: ReturnType<typeof set>[]): Workout => ({
  id: startedAt,
  name: 'w',
  routineId: null,
  dayId: null,
  startedAt,
  pausedAt: null,
  pausedSec: 0,
  finishedAt: startedAt,
  durationSec: 600,
  exercises: [{ id: `e-${startedAt}`, name, restSec: 90, sets }],
})

const history = [
  w('2026-10-20T10:00:00', 'Bench', [set('a', 100)]),
  w('2026-11-03T10:00:00', 'Bench', [set('b', 105), set('c', 100, false)]),
  w('2026-11-03T18:00:00', 'Squat', [set('d', 140), set('e', 140)]),
  w('2026-11-20T10:00:00', 'bench ', [set('f', 100)]),
]

describe('month keys', () => {
  it('formats local months and wraps years', () => {
    expect(monthKey(new Date(2026, 0, 31))).toBe('2026-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
  })

  it('validates the URL form', () => {
    expect(MONTH_KEY_PATTERN.test('2026-11')).toBe(true)
    expect(MONTH_KEY_PATTERN.test('2026-13')).toBe(false)
  })
})

describe('monthReport', () => {
  const r = monthReport(history, '2026-11')

  it('totals only the month, counting done sets and distinct days', () => {
    expect(r.totals).toMatchObject({ workouts: 3, activeDays: 2, sets: 4 })
    expect(r.previous).toMatchObject({ workouts: 1, sets: 1 })
  })

  it('counts PRs against all earlier history', () => {
    // 105 beats October's 100; Squat has no history, so no PR.
    expect(r.totals.prs).toBe(1)
  })

  it('ranks exercises by done sets, merging name variants', () => {
    expect(r.topExercises).toEqual([
      { name: 'Bench', sets: 2 },
      { name: 'Squat', sets: 2 },
    ])
  })
})

describe('changeVs', () => {
  it('is null with nothing to compare', () => {
    expect(changeVs(3, 0)).toBeNull()
    expect(changeVs(3, 5)).toBe(-2)
  })
})
