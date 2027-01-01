import { describe, expect, it } from 'vitest'
import { bestScore, findPrSet, prEvents, prSetFor, prSetIdsIn, recordSetId } from '../prLogic'
import type { Workout, WorkoutSet } from '../../types'

const set = (id: string, weightKg: number | null, reps: number | null, isDone = true): WorkoutSet => ({
  id,
  weightKg,
  reps,
  durationSec: null,
  distanceM: null,
  kind: 'normal',
  rir: null,
  isDone,
})

// 'bench-press-barbell' tracks weight × reps; 'air-squat' (bodyweight) tracks reps only.
const BENCH = 'bench-press-barbell'
const SQUAT = 'air-squat'

const workout = (sets: WorkoutSet[], exerciseId = BENCH) =>
  ({ exercises: [{ id: 'e', exerciseId, name: exerciseId, sets, restSec: 90 }] }) as unknown as Workout

describe('bestScore', () => {
  it('weight exercises rank by best Epley estimate', () => {
    const history = [workout([set('a', 100, 1)]), workout([set('b', 90, 5)])]
    expect(bestScore(history, { exerciseId: BENCH, name: BENCH })).toBe(105)
  })

  it('bodyweight exercises rank by reps', () => {
    expect(bestScore([workout([set('a', null, 110)], SQUAT)], { exerciseId: SQUAT, name: SQUAT })).toBe(110)
  })

  it('is null when never logged', () => {
    expect(bestScore([], { exerciseId: BENCH, name: BENCH })).toBeNull()
  })
})

describe('findPrSet', () => {
  it('picks the highest ticked set above the previous best', () => {
    const sets = [set('1', 100, 1), set('2', 100, 3), set('3', 200, 1, false)]
    expect(findPrSet(sets, 100, 'weightReps')).toEqual({ setId: '2', value: 110 })
  })

  it('needs to strictly beat the previous best', () => {
    expect(findPrSet([set('1', 100, 1)], 100, 'weightReps')).toBeNull()
  })

  it('first set wins a tie', () => {
    expect(findPrSet([set('1', 120, 1), set('2', 120, 1)], 100, 'weightReps')?.setId).toBe('1')
  })

  it('never flags without history', () => {
    expect(findPrSet([set('1', 300, 1)], null, 'weightReps')).toBeNull()
  })
})

describe('prSetFor', () => {
  it('flags a bodyweight set with more reps than ever (110 -> 120)', () => {
    const history = [workout([set('old', null, 110)], SQUAT)]
    const today = { exerciseId: SQUAT, name: SQUAT, sets: [set('new', null, 120)] }
    expect(prSetFor(history, today)).toEqual({ setId: 'new', value: 120 })
  })
})

describe('prSetIdsIn', () => {
  it('marks sets that beat only the workouts before that day', () => {
    const w1 = { ...workout([set('a', 100, 1)]), id: 'w1', startedAt: '2026-12-01' } as Workout
    const w2 = { ...workout([set('b', 110, 1)]), id: 'w2', startedAt: '2026-12-02' } as Workout
    const w3 = { ...workout([set('c', 105, 1)]), id: 'w3', startedAt: '2026-12-03' } as Workout
    const all = [w3, w2, w1]
    expect([...prSetIdsIn(all, w2)]).toEqual(['b'])
    expect([...prSetIdsIn(all, w3)]).toEqual([]) // 105 < 110 from the day before
    expect([...prSetIdsIn(all, w1)]).toEqual([]) // first ever: no history, no PR
  })
})

describe('same score the next day is not a PR', () => {
  const day1 = { ...workout([set('d1', null, 200)], SQUAT), id: 'day1', startedAt: '2026-12-10T10:00:00Z' } as Workout
  const day2 = { ...workout([set('d2', null, 200)], SQUAT), id: 'day2', startedAt: '2026-12-11T10:00:00Z' } as Workout
  const squat = { exerciseId: SQUAT, name: SQUAT }

  it('live workout: tying yesterday gives no trophy', () => {
    expect(prSetFor([day1], { ...squat, sets: [set('today', null, 200)] })).toBeNull()
    expect(prSetFor([day1], { ...squat, sets: [set('today', null, 201)] })?.setId).toBe('today')
  })

  it('past workout page: day 1 keeps its PR, day 2 gets none', () => {
    const all = [day2, day1, { ...workout([set('d0', null, 130)], SQUAT), id: 'day0', startedAt: '2026-12-09T10:00:00Z' } as Workout]
    expect([...prSetIdsIn(all, day1)]).toEqual(['d1'])
    expect([...prSetIdsIn(all, day2)]).toEqual([])
  })

  it('history tab: the record belongs to the first day that reached it', () => {
    expect(recordSetId([day2, day1], squat)).toBe('d1')
  })
})

describe('prEvents', () => {
  const day = (n: number, ...lifts: { readonly name: string; readonly exerciseId?: string; readonly kg: readonly number[] }[]) =>
    ({
      id: `day${n}`,
      startedAt: `2026-01-0${n}T10:00:00Z`,
      exercises: lifts.map((l, i) => ({ ...l, id: `${n}-${i}`, restSec: 90, sets: l.kg.map((kg, j) => set(`${n}-${i}-${j}`, kg, 1)) })),
    }) as unknown as Workout

  it('finds the same PRs as prSetIdsIn, also when old entries have no id', () => {
    const all = [
      day(6, { name: 'Renamed', exerciseId: 'a', kg: [62, 62] }, { name: 'Bench', kg: [63] }),
      day(5, { name: 'Bench', kg: [59] }, { name: 'Bench', kg: [61] }),
      day(4, { name: 'bench ', exerciseId: 'b', kg: [52] }, { name: 'Bench', exerciseId: 'a', kg: [58] }),
      day(3, { name: 'Other name', exerciseId: 'a', kg: [70] }),
      day(2, { name: 'Bench', exerciseId: 'a', kg: [55, 60] }),
      day(1, { name: 'Bench', kg: [50] }),
    ]
    const expected = all.flatMap((w) => [...prSetIdsIn(all, w)]).sort()
    expect(expected.length).toBeGreaterThan(3)
    expect(prEvents(all).map((e) => e.setId).sort()).toEqual(expected)
  })

  it('keeps the record it beat', () => {
    expect(prEvents([day(1, { name: 'Row', kg: [50] }), day(2, { name: 'Row', kg: [60] })])).toMatchObject([{ previous: 50, value: 60 }])
  })
})
