import { describe, expect, it } from 'vitest'
import { sessionsSinceBest } from '../stallLogic'
import type { SetKind, Workout } from '../../types'

const workout = (day: number, kg: number, reps = 5, kind: SetKind = 'normal'): Workout => {
  const date = `2026-01-${String(day).padStart(2, '0')}`
  return {
    id: `w${day}`,
    name: 'Push',
    routineId: null,
    dayId: null,
    startedAt: `${date}T10:00:00.000Z`,
    pausedAt: null,
    pausedSec: 0,
    finishedAt: `${date}T11:00:00.000Z`,
    durationSec: 3600,
    exercises: [
      {
        id: `e${day}`,
        exerciseId: 'bench',
        name: 'Bench',
        restSec: 90,
        sets: [{ id: `s${day}`, weightKg: kg, reps, durationSec: null, distanceM: null, kind, rir: null, isDone: true }],
      },
    ],
  }
}

const bench = { exerciseId: 'bench', name: 'Bench' }

describe('sessionsSinceBest', () => {
  it('counts sessions after the last new best, in date order whatever the input order', () => {
    const ws = [workout(4, 100), workout(1, 90), workout(3, 95), workout(2, 100)]
    expect(sessionsSinceBest(ws, bench)).toBe(2)
  })

  it('resets when a session beats the best', () => {
    expect(sessionsSinceBest([workout(1, 100), workout(2, 100), workout(3, 102.5)], bench)).toBe(0)
  })

  it('counts a heavier single that is a lower est. 1RM as no progress', () => {
    // 100 x 5 ≈ 116.7 est. 1RM; 110 x 1 = 110.
    expect(sessionsSinceBest([workout(1, 100, 5), workout(2, 110, 1)], bench)).toBe(1)
  })

  it('counts more total work at the same top set as progress', () => {
    const base = workout(2, 20, 12)
    const [ex] = base.exercises
    const extraSet = { ...ex!.sets[0]!, id: 's2b', reps: 10 }
    const moreWork: Workout = { ...base, exercises: [{ ...ex!, sets: [...ex!.sets, extraSet] }] }
    expect(sessionsSinceBest([workout(1, 20, 12), moreWork], bench)).toBe(0)
  })

  it('ignores warm-up-only sessions and other exercises', () => {
    expect(sessionsSinceBest([workout(1, 100), workout(2, 60, 5, 'warmup')], bench)).toBe(0)
    expect(sessionsSinceBest([workout(1, 100), workout(2, 90)], { exerciseId: 'squat', name: 'Squat' })).toBe(0)
  })
})
