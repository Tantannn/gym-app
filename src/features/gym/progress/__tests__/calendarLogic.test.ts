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
    expect(weekStreak([], now)).toEqual({ current: 0, best: 0, status: 'none' })
  })

  it('counts consecutive weeks up to this one, several workouts in a week count once', () => {
    const h = [w('2026-12-08T10:00:00'), w('2026-12-07T10:00:00'), w('2026-12-02T10:00:00'), w('2026-11-24T10:00:00')]
    expect(weekStreak(h, now)).toEqual({ current: 3, best: 3, status: 'lit' })
  })

  it('stays alive when only last week was trained', () => {
    expect(weekStreak([w('2026-12-03T10:00:00'), w('2026-11-26T10:00:00')], now)).toEqual({ current: 2, best: 2, status: 'atRisk' })
  })

  it('breaks after a fully empty week, best keeps the longer run', () => {
    const h = [
      w('2026-11-25T10:00:00'),
      w('2026-11-18T10:00:00'),
      w('2026-11-11T10:00:00'),
    ]
    expect(weekStreak(h, now)).toEqual({ current: 0, best: 3, status: 'none' })
  })

  it('treats Sunday night and Monday morning as different weeks', () => {
    expect(weekStreak([w('2026-12-06T23:00:00'), w('2026-12-07T07:00:00')], now).current).toBe(2)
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
  it('levels up at 4, 12 and 26 weeks', () => {
    expect([0, 3, 4, 11, 12, 25, 26, 100].map((n) => flameTier(n).tier)).toEqual([
      'spark', 'spark', 'blaze', 'blaze', 'inferno', 'inferno', 'blue', 'blue',
    ])
  })

  it('names the next level, none after the top', () => {
    expect(nextFlameTier(5)?.minWeeks).toBe(12)
    expect(nextFlameTier(30)).toBeNull()
  })
})
