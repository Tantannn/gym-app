import { describe, expect, it } from 'vitest'
import { findPrSet } from '../../log/prLogic'
import { workoutVolume } from '../../log/progressLogic'
import { addRoutineSet } from '../../routines/routineLogic'
import { setLabels, setSchema, type SetKind, type WorkoutSet } from '../../types'
import { sessionStats, setPosition } from '../sessionLogic'

/** Item i, or throw: a missing item fails the test instead of passing through `?.`. */
const nth = <T,>(xs: readonly T[], i: number): T => {
  const v = xs[i]
  if (v === undefined) throw new Error(`no item ${i}`)
  return v
}

const set = (id: string, weightKg: number, kind: SetKind = 'normal', isDone = true): WorkoutSet => ({
  id,
  weightKg,
  reps: 5,
  durationSec: null,
  distanceM: null,
  kind,
  rir: null,
  isDone,
})

describe('warm-up sets', () => {
  it('numbers working sets only', () => {
    expect(setLabels([set('a', 20, 'warmup'), set('b', 40, 'warmup'), set('c', 60), set('d', 60)])).toEqual(['W', 'W', '1', '2'])
  })

  it('letters failure and drop sets, which still count as working sets', () => {
    const sets = [set('w', 20, 'warmup'), set('a', 60), set('f', 60, 'failure'), set('d', 40, 'drop')]
    expect(setLabels(sets)).toEqual(['W', '1', 'F', 'D'])
    expect(sessionStats({ exercises: [{ id: 'e', name: 'Bench', restSec: 90, sets }] }).doneSets).toBe(3)
  })

  it('never count toward volume, set totals or PRs', () => {
    const sets = [set('w', 100, 'warmup'), set('n', 60)]
    const exercises = [{ id: 'e', name: 'Bench', restSec: 90, sets }]
    expect(workoutVolume({ exercises })).toBe(300)
    expect(sessionStats({ exercises })).toEqual({ volumeKg: 300, doneSets: 1 })
    expect(findPrSet(sets, 400, 'weightReps')?.setId).not.toBe('w')
  })

  it('positions count within the kind', () => {
    const exercise = { id: 'e', name: 'Bench', restSec: 90, sets: [set('w', 20, 'warmup', false), set('a', 60, 'normal', false), set('b', 60, 'normal', false)] }
    expect(setPosition({ exercise, set: nth(exercise.sets, 0), setIndex: 0 })).toBe('Warm-up 1/1')
    expect(setPosition({ exercise, set: nth(exercise.sets, 1), setIndex: 1 })).toBe('Set 1/2')
  })

  it('a routine set added after a warm-up is a working set', () => {
    const e = { id: 'r', exerciseId: 'x', name: 'X', restSec: 90, sets: [{ kg: 20, reps: 10, durationSec: null, distanceM: null, kind: 'warmup' as const }] }
    expect(addRoutineSet(e).sets[1]).toEqual({ kg: 20, reps: 10, durationSec: null, distanceM: null, kind: 'normal' })
  })

  it('older saved sets without a kind are working sets', () => {
    const old = { id: 's', weightKg: 60, reps: 5, durationSec: null, distanceM: null, isDone: true }
    expect(setSchema.parse(old).kind).toBe('normal')
  })
})
