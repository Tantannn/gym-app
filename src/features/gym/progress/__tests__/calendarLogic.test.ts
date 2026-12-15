import { describe, expect, it } from 'vitest'
import { dayKey, flameTier, nextFlameTier, weekStreak, workoutsByDay, workoutsThisWeek } from '../calendarLogic'
import type { Workout } from '../../types'

const w = (startedAt: string): Workout => ({
  id: startedAt,
  name: 'w',
  routineId: null,
  dayId: null,
  startedAt,
  pausedAt: null,
  pausedSec: 0,
  finishedAt: startedAt,
  durationSec: 0,
  exercises: [],
})

const now = new Date('2026-12-09T12:00:00') // Wednesday

describe('weekStreak', () => {
  it('is zero with no workouts', () => {
    expect(weekStreak([], now)).toEqual({ current: 0, best: 0, status: 'none', freezes: 0, frozenWeeks: [] })
  })

  it('counts consecutive weeks up to this one, several workouts in a week count once', () => {
    const h = [w('2026-12-08T10:00:00'), w('2026-12-07T10:00:00'), w('2026-12-02T10:00:00'), w('2026-11-24T10:00:00')]
    expect(weekStreak(h, now)).toMatchObject({ current: 3, best: 3, status: 'lit' })
  })

  it('stays alive when only last week was trained', () => {
    expect(weekStreak([w('2026-12-03T10:00:00'), w('2026-11-26T10:00:00')], now)).toMatchObject({ current: 2, best: 2, status: 'atRisk' })
  })

  it('breaks after a fully empty week, best keeps the longer run', () => {
    const h = [
      w('2026-11-25T10:00:00'),
      w('2026-11-18T10:00:00'),
      w('2026-11-11T10:00:00'),
    ]
    expect(weekStreak(h, now)).toMatchObject({ current: 0, best: 3, status: 'none', freezes: 0 })
  })

  it('treats Sunday night and Monday morning as different weeks', () => {
    expect(weekStreak([w('2026-12-06T23:00:00'), w('2026-12-07T07:00:00')], now).current).toBe(2)
  })
})

describe('streak freezes', () => {
  // One workout per week, `count` weeks ending `endWeeksAgo` weeks before `now`.
  const weeks = (count: number, endWeeksAgo: number) =>
    Array.from({ length: count }, (_, i) => w(new Date(now.getTime() - (endWeeksAgo + i) * 7 * 864e5).toISOString()))

  it('earns one per 8 trained weeks, capped at 3', () => {
    expect(weekStreak(weeks(7, 0), now).freezes).toBe(0)
    expect(weekStreak(weeks(8, 0), now).freezes).toBe(1)
    expect(weekStreak(weeks(40, 0), now).freezes).toBe(3)
  })

  it('a missed week spends a freeze; the count holds', () => {
    const s = weekStreak([...weeks(1, 0), ...weeks(8, 2)], now)
    expect(s).toMatchObject({ current: 9, status: 'lit', freezes: 0 })
    expect(s.frozenWeeks).toHaveLength(1)
  })

  it('a two-week gap spends two', () => {
    expect(weekStreak([...weeks(1, 0), ...weeks(16, 3)], now)).toMatchObject({ current: 17, freezes: 0 })
  })

  it('breaks when the gap is bigger than the bank, and the bank resets', () => {
    expect(weekStreak([...weeks(1, 0), ...weeks(8, 3)], now)).toMatchObject({ current: 1, best: 8, freezes: 0, frozenWeeks: [] })
  })

  it('an open current week spends nothing', () => {
    expect(weekStreak(weeks(8, 1), now)).toMatchObject({ current: 8, status: 'atRisk', freezes: 1 })
  })
})

describe('workoutsByDay', () => {
  it('groups by local day, oldest first', () => {
    const map = workoutsByDay([w('2026-12-08T18:00:00'), w('2026-12-08T07:00:00'), w('2026-12-07T10:00:00')])
    expect(map.get('2026-12-08')?.map((x) => x.startedAt)).toEqual(['2026-12-08T07:00:00', '2026-12-08T18:00:00'])
    expect(map.size).toBe(2)
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('workoutsThisWeek', () => {
  it('keeps Monday onward, drops last Sunday', () => {
    const h = [w('2026-12-07T06:00:00'), w('2026-12-06T22:00:00'), w('2026-12-09T08:00:00')]
    expect(workoutsThisWeek(h, now).map((x) => x.startedAt)).toEqual(['2026-12-07T06:00:00', '2026-12-09T08:00:00'])
  })
})

describe('flame tiers', () => {
  it('levels up at 4, 12, 26, 52 and 104 weeks', () => {
    expect([0, 3, 4, 11, 12, 25, 26, 51, 52, 103, 104, 300].map((n) => flameTier(n).tier)).toEqual([
      'spark', 'spark', 'blaze', 'blaze', 'inferno', 'inferno', 'blue', 'blue', 'purple', 'purple', 'white', 'white',
    ])
  })

  it('names the next level, none after the top', () => {
    expect(nextFlameTier(5)?.minWeeks).toBe(12)
    expect(nextFlameTier(30)?.minWeeks).toBe(52)
    expect(nextFlameTier(104)).toBeNull()
  })
})
