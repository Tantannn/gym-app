import { describe, expect, it } from 'vitest'
import { daysWithRest } from '../routineLogic'
import type { RoutineDay } from '../../types'

const days: RoutineDay[] = [
  { id: 'd1', name: 'Push', exercises: [{ id: 'e1', exerciseId: 'bench', name: 'Bench', restSec: 90, sets: [] }] },
  { id: 'd2', name: 'Pull', exercises: [{ id: 'e2', exerciseId: 'bench', name: 'Bench', restSec: 60, sets: [] }] },
]

describe('daysWithRest', () => {
  it('changes the rest of that exercise on that day only', () => {
    const next = daysWithRest(days, 'd1', { exerciseId: 'bench', name: 'Bench' }, 120)
    expect(next?.[0]?.exercises[0]?.restSec).toBe(120)
    expect(next?.[1]?.exercises[0]?.restSec).toBe(60)
  })

  it('returns null when the day lacks the exercise, the day is gone, or nothing changes', () => {
    expect(daysWithRest(days, 'd1', { exerciseId: 'squat', name: 'Squat' }, 120)).toBeNull()
    expect(daysWithRest(days, 'gone', { exerciseId: 'bench', name: 'Bench' }, 120)).toBeNull()
    expect(daysWithRest(days, 'd1', { exerciseId: 'bench', name: 'Bench' }, 90)).toBeNull()
  })
})
