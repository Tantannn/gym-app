import { describe, expect, it } from 'vitest'
import type { WorkoutExercise } from '../types'
import { isMidRound, linkWithNext, nextInSuperset, supersetActions, supersetLetter, unlink } from '../exercise-card/superset/supersetLogic'

const items = (...ids: (string | undefined)[]) => ids.map((s, i) => ({ id: String(i), ...(s !== undefined && { supersetId: s }) }))
const letters = (xs: ReturnType<typeof items>) => xs.map((_, i) => supersetLetter(xs, i))

/** 'x' = done, 'o' = to do, 'w' = warm-up to do */
const ex = (id: string, sets: string, supersetId?: string): WorkoutExercise => ({
  id,
  name: id,
  restSec: 90,
  ...(supersetId !== undefined && { supersetId }),
  sets: [...sets].map((c, i) => ({
    id: `${id}${i}`,
    weightKg: 50,
    reps: 5,
    durationSec: null,
    distanceM: null,
    kind: c === 'w' ? 'warmup' : 'normal',
    rir: null,
    isDone: c === 'x',
  })),
})

describe('grouping', () => {
  it('letters neighbours with one id; a lone id means nothing', () => {
    expect(letters(items('p', 'p', undefined, 'q', 'q', 'q', 'r'))).toEqual(['A', 'A', null, 'B', 'B', 'B', null])
    expect(letters(items('p', undefined, 'p'))).toEqual([null, null, null])
  })

  it('links two exercises, and joins whole supersets', () => {
    expect(letters(linkWithNext(items(undefined, undefined, undefined), 0, () => 'n'))).toEqual(['A', 'A', null])
    expect(linkWithNext(items('p', 'p', 'q', 'q'), 1, () => 'n').map((i) => i.supersetId)).toEqual(['n', 'n', 'n', 'n'])
  })

  it('does nothing past the end', () => {
    expect(linkWithNext(items(undefined), 0, () => 'n')).toEqual(items(undefined))
  })

  it('unlinks by dropping the key, which Firestore needs', () => {
    const next = unlink(items('p', 'p', 'p'), 0)
    expect(next[0]).not.toHaveProperty('supersetId')
    expect(letters(next)).toEqual([null, 'A', 'A'])
  })

  it('offers linking only at the end of a superset and not on the last exercise', () => {
    const xs = items('p', 'p', undefined)
    const offers = xs.map((_, i) => supersetActions(xs, i, () => undefined))
    expect(offers.map((o) => o.onLinkNext !== null)).toEqual([false, true, false])
    expect(offers.map((o) => o.onUnlink !== null)).toEqual([true, true, false])
  })
})

describe('order of sets', () => {
  const next = (xs: WorkoutExercise[], id: string) => nextInSuperset(xs, id)?.set.id

  it('alternates A1 B1 A2 B2', () => {
    expect(next([ex('a', 'oo', 's'), ex('b', 'oo', 's')], 'a')).toBe('a0')
    expect(next([ex('a', 'xo', 's'), ex('b', 'oo', 's')], 'a')).toBe('b0')
    expect(next([ex('a', 'xo', 's'), ex('b', 'xo', 's')], 'b')).toBe('a1')
    expect(next([ex('a', 'xx', 's'), ex('b', 'xx', 's')], 'b')).toBeUndefined()
  })

  it('does warm-ups first and carries on when one exercise has more sets', () => {
    expect(next([ex('a', 'oo', 's'), ex('b', 'wo', 's')], 'a')).toBe('b0')
    expect(next([ex('a', 'xxo', 's'), ex('b', 'xx', 's')], 'b')).toBe('a2')
  })

  it('is null for an exercise on its own', () => {
    expect(nextInSuperset([ex('a', 'oo'), ex('b', 'oo')], 'a')).toBeNull()
  })

  it('rests only when the round is complete', () => {
    const a = ex('a', 'xo', 's')
    const b = ex('b', 'xo', 's')
    const mid = [a, ex('b', 'oo', 's')]
    expect(isMidRound(mid, a, { kind: 'normal' })).toBe(true)
    expect(isMidRound([a, b], b, { kind: 'normal' })).toBe(false)
    expect(isMidRound(mid, a, { kind: 'warmup' })).toBe(false)
    expect(isMidRound([ex('a', 'xo'), ex('b', 'oo')], ex('a', 'xo'), { kind: 'normal' })).toBe(false)
  })
})
