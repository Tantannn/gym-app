import { describe, expect, it } from 'vitest'
import { daySeries } from '../progressLogic'
import type { Workout } from '../../types'

const workout = (startedAt: string, dayId: string | null, kg: number, reps: number, durationSec = 3600): Workout => ({
  id: startedAt,
  name: 'W',
  routineId: dayId ? 'r1' : null,
  dayId,
  startedAt,
  pausedAt: null,
  pausedSec: 0,
  finishedAt: startedAt,
  durationSec,
  exercises: [
    {
      id: 'e',
      exerciseId: 'bench',
      name: 'Bench',
      restSec: 90,
      sets: [{ id: 's', weightKg: kg, reps, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true }],
    },
  ],
})

describe('daySeries', () => {
  // Newest first, as history is stored.
  const history = [
    workout('2026-12-08T10:00:00Z', 'd1', 34, 10, 1800),
    workout('2026-12-05T10:00:00Z', 'd2', 100, 5),
    workout('2026-12-01T10:00:00Z', 'd1', 30, 10, 2400),
    workout('2026-11-28T10:00:00Z', null, 50, 5),
  ]

  it('keeps only workouts started from that day, oldest first', () => {
    expect(daySeries(history, 'r1', 'd1', 'volume').map((p) => p.value)).toEqual([300, 340])
  })

  it('sums reps and reads the duration', () => {
    expect(daySeries(history, 'r1', 'd1', 'reps').map((p) => p.value)).toEqual([10, 10])
    expect(daySeries(history, 'r1', 'd1', 'duration').map((p) => p.value)).toEqual([2400, 1800])
  })

  it('is empty for a day never trained', () => {
    expect(daySeries(history, 'r1', 'd3', 'volume')).toEqual([])
  })
})
