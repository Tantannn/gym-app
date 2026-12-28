import { describe, expect, it } from 'vitest'
import { setPosition, upNext } from '../sessionLogic'
import type { ActiveSession, WorkoutExercise } from '../../types'

const set = (id: string, isDone: boolean) => ({ id, weightKg: 60, reps: 5, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone })
const ex = (id: string, sets: WorkoutExercise['sets']): WorkoutExercise => ({ id, exerciseId: id, name: id, restSec: 90, sets })
const session = (exercises: WorkoutExercise[]): ActiveSession => ({
  id: 's',
  name: 'W',
  routineId: null,
  dayId: null,
  startedAt: '2026-12-10T10:00:00Z',
  pausedAt: null,
  pausedSec: 0,
  exercises,
})

describe('upNext', () => {
  const s = session([ex('squat', [set('a', true), set('b', false)]), ex('bench', [set('c', false)])])

  it('stays on the focused exercise while it has sets left', () => {
    const next = upNext(s, 'bench')
    expect(next?.set.id).toBe('c')
  })

  it('falls back to the first exercise with an unticked set', () => {
    const next = upNext(s, null)
    expect(next?.set.id).toBe('b')
    expect(next && setPosition(next)).toBe('Set 2/2')
  })

  it('moves on when the focused exercise is finished', () => {
    const done = session([ex('squat', [set('a', true)]), ex('bench', [set('c', false)])])
    expect(upNext(done, 'squat')?.set.id).toBe('c')
  })

  it('takes turns inside a superset', () => {
    const pair = (squatDone: boolean) => [
      { ...ex('squat', [set('a', squatDone), set('b', false)]), supersetId: 'x' },
      { ...ex('bench', [set('c', false)]), supersetId: 'x' },
    ]
    expect(upNext(session(pair(false)), null)?.set.id).toBe('a')
    expect(upNext(session(pair(true)), 'squat')?.set.id).toBe('c')
  })

  it('is null when every set is ticked', () => {
    expect(upNext(session([ex('squat', [set('a', true)])]), 'squat')).toBeNull()
  })
})
