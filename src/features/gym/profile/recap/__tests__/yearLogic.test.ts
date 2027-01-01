import { describe, expect, it } from 'vitest'
import { compareVolume, dayPart, moviesIn, pastRecapYears, recapYearFor, slidesFor, yearRecap } from '../yearLogic'

type Workout = Parameters<typeof yearRecap>[0][number]

let nextId = 0
const set = (weightKg: number, reps = 1) => ({
  id: `s${nextId++}`, weightKg, reps, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true,
})
type Lift = { readonly name: string; readonly exerciseId?: string; readonly kg: readonly number[] }

const w = (startedAt: string, ...lifts: Lift[]): Workout => ({
  id: startedAt,
  name: 'w',
  routineId: null,
  dayId: null,
  startedAt,
  pausedAt: null,
  pausedSec: 0,
  finishedAt: startedAt,
  durationSec: 3600,
  exercises: lifts.map((l, i) => ({ id: `${startedAt}-${i}`, name: l.name, exerciseId: l.exerciseId, restSec: 90, sets: l.kg.map((kg) => set(kg)) })),
})
const bench = (...kg: number[]): Lift => ({ name: 'Bench', kg })
const squat = (...kg: number[]): Lift => ({ name: 'Squat', kg })

// Newest first, like the query.
const history = [
  w('2027-01-02T10:00:00', bench(200)),
  w('2026-12-31T23:30:00', bench(110), squat(120)),
  w('2026-03-09T18:00:00', bench(105), squat(100)),
  w('2026-03-02T18:00:00', bench(90)),
  w('2026-01-01T00:10:00', bench(95)),
  w('2025-12-30T10:00:00', bench(100)),
]

describe('recapYearFor', () => {
  it('is only on in December and January', () => {
    expect(recapYearFor(new Date(2026, 11, 1))).toBe(2026)
    expect(recapYearFor(new Date(2027, 0, 31))).toBe(2026)
    expect(recapYearFor(new Date(2027, 1, 1))).toBeNull()
    expect(recapYearFor(new Date(2026, 10, 30))).toBeNull()
  })
})

describe('pastRecapYears', () => {
  it('lists finished years with workouts, newest first', () => {
    expect(pastRecapYears(history, new Date(2027, 5, 1))).toEqual([2026, 2025])
    expect(pastRecapYears([], new Date(2027, 5, 1))).toEqual([])
  })

  it('leaves out the year that has its own card', () => {
    expect(pastRecapYears(history, new Date(2026, 11, 31))).toEqual([2025])
    expect(pastRecapYears(history, new Date(2027, 0, 5))).toEqual([2025])
  })
})

describe('yearRecap', () => {
  const r = yearRecap(history, 2026)

  it('counts only that local year', () => {
    expect(r).toMatchObject({ workouts: 4, previousWorkouts: 1, activeDays: 4, durationSec: 4 * 3600, volumeKg: 620 })
  })

  it('finds the busiest month, weekday and time of day', () => {
    expect(r).toMatchObject({ busiestMonth: 2, topWeekday: 1, topDayPart: 'evening' })
    expect(r?.months).toEqual([1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1])
  })

  it('judges records against earlier years and ignores later ones', () => {
    // Bench 105 and 110 beat 2025's 100; Squat 120 beats 100.
    expect(r?.prs).toBe(3)
    expect(r?.gain).toMatchObject({ name: 'Squat', from: 100, to: 120 })
  })

  it('takes the longest streak inside the year', () => {
    expect(r?.bestStreakWeeks).toBe(2)
  })

  it('is null for a year without workouts', () => {
    expect(yearRecap(history, 2024)).toBeNull()
  })
})

describe('slidesFor', () => {
  it('shows all ten slides for a full year and drops empty ones', () => {
    const full = yearRecap(history, 2026)
    const empty = yearRecap([w('2026-05-01T10:00:00')], 2026)
    expect(full && slidesFor(full)).toHaveLength(10)
    expect(empty && slidesFor(empty)).toEqual(['intro', 'workouts', 'months', 'rhythm', 'streak', 'summary'])
  })
})

describe('dayPart', () => {
  it('splits at 4, 11, 17 and 21', () => {
    expect([3, 4, 11, 17, 21].map(dayPart)).toEqual(['night', 'morning', 'afternoon', 'evening', 'night'])
  })
})

describe('moviesIn', () => {
  it('counts whole two-hour movies, from two up', () => {
    expect(moviesIn(4 * 3600 - 1)).toBeNull()
    expect(moviesIn(5 * 3600)).toBe(2)
  })
})

describe('compareVolume', () => {
  it('picks the heaviest thing it equals at least five of', () => {
    expect(compareVolume(799)).toBeNull()
    expect(compareVolume(800)).toEqual({ thing: 'gorilla', count: 5 })
    expect(compareVolume(59_999)).toEqual({ thing: 'elephant', count: 9 })
    expect(compareVolume(60_000)).toEqual({ thing: 'bus', count: 5 })
    expect(compareVolume(2_100_000)).toEqual({ thing: 'spaceStation', count: 5 })
  })
})
