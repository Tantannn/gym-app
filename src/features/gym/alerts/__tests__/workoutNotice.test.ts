import { describe, expect, it } from 'vitest'
import type { WorkoutExercise, WorkoutSet } from '../../types'
import type { WeightPrefs } from '../../weight/weightLogic'
import { setTargetLabel, workoutNotice } from '../workoutNotice'

/** Item i, or throw: a missing item fails the test instead of passing through `?.`. */
const nth = <T,>(xs: readonly T[], i: number): T => {
  const v = xs[i]
  if (v === undefined) throw new Error(`no item ${i}`)
  return v
}

const prefs: WeightPrefs = { unit: 'kg', barKg: 20, perSide: {}, perSideForNew: false,
  barKgByExercise: {}, platesOff: { kg: [], lb: [] } }
const set = (weightKg: number | null, reps: number | null): WorkoutSet => ({
  id: 's2',
  weightKg,
  reps,
  durationSec: null,
  distanceM: null,
  kind: 'normal',
  rir: null,
  isDone: false,
})

describe('setTargetLabel', () => {
  it('shows per-side weight as typed, with reps', () => {
    expect(setTargetLabel(set(110, 5), 'weightReps', 'perSide', prefs)).toBe('45 kg/side × 5 reps')
    expect(setTargetLabel(set(60, 8), 'weightReps', 'total', prefs)).toBe('60 kg × 8 reps')
  })

  it('leaves out what is not filled in', () => {
    expect(setTargetLabel(set(null, 5), 'weightReps', 'total', prefs)).toBe('5 reps')
    expect(setTargetLabel(set(null, null), 'weightReps', 'total', prefs)).toBeNull()
  })
})

describe('workoutNotice', () => {
  const exercise: WorkoutExercise = {
    id: 'e',
    exerciseId: 'bench',
    name: 'Bench Press (Barbell)',
    restSec: 300,
    sets: [{ ...set(32.5, 5), id: 's1', isDone: true }, set(32.5, 5), set(32.5, 5)],
  }
  const next = { exercise, set: nth(exercise.sets, 1), setIndex: 1 }
  const rest = { exerciseId: 'ex1', exerciseName: 'Bench Press (Barbell)', endsAt: 300_000, totalSec: 300 }

  it('names the set to do, with a Complete Set button', () => {
    const n = workoutNotice('Push', next, '32.5 kg × 5 reps', null, 'p.jpg', true)
    expect(n.title).toBe('Bench Press (Barbell)')
    expect(n.body).toBe('Set 2/3 - 32.5 kg × 5 reps')
    expect(n.actions.map((a) => a.id)).toEqual(['completeSet'])
    expect(n.rest).toBeNull()
  })

  it('while resting announces the next set and offers Skip, -15s, +15s', () => {
    const n = workoutNotice('Push', next, '32.5 kg × 5 reps', rest, null, true)
    expect(n.rest?.body).toBe('Next: Set 2 of 3 (32.5 kg × 5 reps)')
    expect(n.rest?.actions.map((a) => a.label)).toEqual(['Skip', '-15s', '+15s'])
    expect(n.rest?.totalSec).toBe(300)
  })

  it('has no Complete Set once every set is ticked', () => {
    expect(workoutNotice('Push', null, null, null, null, true).actions).toEqual([])
  })
})
