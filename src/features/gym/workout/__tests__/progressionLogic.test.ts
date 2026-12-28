import { describe, expect, it } from 'vitest'
import { suggestBumps, wasTooEasy } from '../progression/progressionLogic'
import type { SetKind, WorkoutSet } from '../../types'

const set = (id: string, weightKg: number | null, rir: number | null, kind: SetKind = 'normal', isDone = true): WorkoutSet => ({
  id,
  weightKg,
  reps: 5,
  durationSec: null,
  distanceM: null,
  kind,
  rir,
  isDone,
})

describe('wasTooEasy', () => {
  it('straight sets: every set at the top weight needs 2+', () => {
    expect(wasTooEasy([set('a', 100, 2), set('b', 100, 3)])).toBe(true)
    expect(wasTooEasy([set('a', 100, 2), set('b', 100, 1)])).toBe(false)
    expect(wasTooEasy([set('a', 100, 2), set('b', 100, null)])).toBe(false)
  })

  it('judges a top set + back-offs by the top set only', () => {
    expect(wasTooEasy([set('t', 100, 2), set('b1', 85, 3), set('b2', 85, 0)])).toBe(true)
    expect(wasTooEasy([set('t', 100, 0), set('b1', 85, 3), set('b2', 85, 3)])).toBe(false)
  })

  it('ignores drop sets', () => {
    expect(wasTooEasy([set('a', 100, 2), set('d', 120, 0, 'drop')])).toBe(true)
  })

  it('ignores warm-ups and unticked sets', () => {
    expect(wasTooEasy([set('w', 60, 0, 'warmup'), set('a', 100, 2), set('x', 100, 0, 'normal', false)])).toBe(true)
  })

  it('suggests nothing without history', () => {
    expect(wasTooEasy(null)).toBe(false)
    expect(wasTooEasy([set('w', 60, 4, 'warmup')])).toBe(false)
  })
})

describe('suggestBumps', () => {
  const last = [set('w', 60, null, 'warmup'), set('a', 100, 2), set('b', 90, 3)]

  it('adds one step to each matching working set, leaving warm-ups and ticked sets alone', () => {
    const now = [set('w2', 60, null, 'warmup', false), set('a2', 100, null, 'normal', true), set('b2', 90, null, 'normal', false)]
    expect(suggestBumps(last, now, 'kg')).toEqual([{ setId: 'b2', weightKg: 92.5 }])
  })

  it('skips sets already at or above the suggestion', () => {
    const now = [set('a2', 102.5, null, 'normal', false), set('b2', 80, null, 'normal', false)]
    expect(suggestBumps(last, now, 'kg')).toEqual([{ setId: 'b2', weightKg: 92.5 }])
  })

  it('steps 5 lb in pounds', () => {
    const now = [set('a2', null, null, 'normal', false)]
    expect(suggestBumps([set('a', 100, 2)], now, 'lb')[0]?.weightKg).toBeCloseTo(100 + 5 * 0.45359237)
  })

  it('is empty when last time was not too easy', () => {
    expect(suggestBumps([set('a', 100, 1)], [set('a2', 100, null, 'normal', false)], 'kg')).toEqual([])
  })
})
