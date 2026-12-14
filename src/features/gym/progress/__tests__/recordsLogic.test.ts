import { describe, expect, it } from 'vitest'
import { exerciseHistory, personalRecords } from '../recordsLogic'
import type { Workout, WorkoutSet } from '../../types'

const set = (weightKg: number, reps: number): WorkoutSet => ({
  id: `${weightKg}x${reps}`,
  weightKg,
  reps,
  durationSec: null,
  distanceM: null,
  kind: 'normal',
  rir: null,
  isDone: true,
})

const workout = (id: string, startedAt: string, sets: WorkoutSet[], exerciseId = 'bench'): Workout =>
  ({
    id,
    name: `W ${id}`,
    startedAt,
    exercises: [{ id: `e-${id}`, exerciseId, name: exerciseId, sets, restSec: 90 }],
  }) as unknown as Workout

const bench = { exerciseId: 'bench', name: 'bench' }

describe('exerciseHistory', () => {
  it('keeps only workouts with the exercise, in the given order', () => {
    const ws = [workout('2', '2026-12-02', [set(60, 5)]), workout('x', '2026-12-01', [set(10, 10)], 'curl'), workout('1', '2026-11-30', [set(50, 5)])]
    expect(exerciseHistory(ws, bench).map((s) => s.workoutId)).toEqual(['2', '1'])
  })
})

describe('personalRecords', () => {
  it('reports each all-time best with the date it was set', () => {
    const ws = [
      workout('1', '2026-11-30T10:00:00Z', [set(100, 1), set(60, 10)]),
      workout('2', '2026-12-02T10:00:00Z', [set(90, 5)]),
    ]
    const byLabel = Object.fromEntries(personalRecords(ws, bench, 'weightReps').map((r) => [r.label, r]))
    expect(byLabel['Heaviest weight']?.value).toBe(100)
    expect(byLabel['Best est. 1RM']?.value).toBe(105) // 90 × (1 + 5/30)
    expect(byLabel['Best est. 1RM']?.time).toBe(Date.parse('2026-12-02T10:00:00Z'))
    expect(byLabel['Best set volume']?.value).toBe(600)
    expect(byLabel['Best session volume']?.value).toBe(700)
    expect(byLabel['Most reps']?.value).toBe(10)
  })

  it('is empty without history', () => {
    expect(personalRecords([], bench, 'weightReps')).toEqual([])
  })
})
