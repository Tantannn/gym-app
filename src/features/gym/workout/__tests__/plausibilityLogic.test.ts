import { describe, expect, it } from 'vitest'
import type { WorkoutSet } from '../../types'
import { isImplausibleJump } from '../progression/plausibilityLogic'

const mk = (weightKg: number | null, kind: WorkoutSet['kind'] = 'normal'): WorkoutSet =>
  ({ id: 'x', kind, weightKg, reps: 5, isDone: true, rir: null }) as WorkoutSet

describe('isImplausibleJump', () => {
  const last = [mk(20), mk(22.5)]

  it('flags a typo-sized jump over the last top set', () => {
    expect(isImplausibleJump(mk(225), last)).toBe(true)
  })

  it('accepts a normal progression', () => {
    expect(isImplausibleJump(mk(25), last)).toBe(false)
  })

  it('ignores big ratios on tiny loads', () => {
    expect(isImplausibleJump(mk(10), [mk(5)])).toBe(false)
  })

  it('gives no verdict without history, warm-ups or a weight', () => {
    expect(isImplausibleJump(mk(225), null)).toBe(false)
    expect(isImplausibleJump(mk(225, 'warmup'), last)).toBe(false)
    expect(isImplausibleJump(mk(null), last)).toBe(false)
  })
})
