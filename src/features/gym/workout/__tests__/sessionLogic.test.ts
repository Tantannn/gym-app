import { describe, expect, it } from 'vitest'
import {
  addExercises,
  addSet,
  cleanEditedWorkout,
  adjustRest,
  countUndoneSets,
  elapsedSec,
  finishSession,
  pauseSession,
  resumeSession,
  formatDuration,
  formatWorkoutTime,
  insertSet,
  lastPerformance,
  parseBoundedNumber,
  previousSet,
  removeSet,
  reorderSessionExercises,
  replaceSessionExercise,
  restFraction,
  restRemainingSec,
  restSecAfter,
  startRest,
  sessionStats,
  startSession,
  updateSet,
  withDuration,
} from '../sessionLogic'
import { MAX_WORKOUT_SEC, type Routine, type Workout } from '../../types'

/** Item i, or throw: a missing item fails the test instead of passing through `?.`. */
const nth = <T,>(xs: readonly T[], i: number): T => {
  const v = xs[i]
  if (v === undefined) throw new Error(`no item ${i}`)
  return v
}

const counterId = () => {
  let n = 0
  return () => `id${++n}`
}

const ROUTINE: Routine = {
  id: 'r1',
  name: 'PPL',
  createdAt: '2026-01-01T00:00:00Z',
  sortOrder: null,
  days: [
    {
      id: 'd1',
      name: 'Push',
      exercises: [
        {
          id: 'e',
          exerciseId: 'bench-press-barbell',
          name: 'Bench Press (Barbell)',
          restSec: 120,
          sets: [
            { kg: 60, reps: 10, durationSec: null, distanceM: null, kind: 'normal' as const },
            { kg: 70, reps: 6, durationSec: null, distanceM: null, kind: 'normal' as const },
          ],
        },
      ],
    },
  ],
}
const SOURCE = { routine: ROUTINE, day: nth(ROUTINE.days, 0) }

describe('session', () => {
  it('starts from a routine day with per-set targets prefilled', () => {
    const s = startSession(SOURCE, new Date(), counterId())
    expect(s).toMatchObject({ name: 'PPL · Push', routineId: 'r1', dayId: 'd1' })
    expect(s.exercises[0]).toMatchObject({ exerciseId: 'bench-press-barbell', restSec: 120 })
    expect(s.exercises[0]?.sets.map((x) => [x.weightKg, x.reps, x.isDone])).toEqual([
      [60, 10, false],
      [70, 6, false],
    ])
  })

  it('empty workout has no routine', () => {
    expect(startSession(null, new Date(), counterId())).toMatchObject({ routineId: null, dayId: null, exercises: [] })
  })

  it('new set copies previous weight/reps but not done', () => {
    const newId = counterId()
    let s = startSession(SOURCE, new Date(), newId)
    const ex = nth(s.exercises, 0)
    s = updateSet(s, ex.id, nth(ex.sets, 1).id, { durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true })
    s = addSet(s, ex.id, newId)
    expect(s.exercises[0]?.sets[2]).toMatchObject({ weightKg: 70, reps: 6, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: false })
  })

  it('adds picked exercises with one empty set', () => {
    const s = addExercises(startSession(null, new Date(), counterId()), [{ exerciseId: 'squat-barbell', name: 'Squat (Barbell)' }])
    expect(s.exercises[0]).toMatchObject({ exerciseId: 'squat-barbell', sets: [{ weightKg: null, reps: null }] })
  })

  it('finish keeps only done sets, counts undone and computes duration', () => {
    let s = startSession(SOURCE, new Date('2026-12-09T10:00:00Z'), counterId())
    const ex = nth(s.exercises, 0)
    s = updateSet(s, ex.id, nth(ex.sets, 0).id, { durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true })
    expect(countUndoneSets(s)).toBe(1)
    const w = finishSession(s, new Date('2026-12-09T10:45:30Z'))
    expect(w.durationSec).toBe(2730)
    expect(w.exercises[0]?.sets).toHaveLength(1)
    expect(w).toMatchObject({ routineId: 'r1', dayId: 'd1' })
  })

  it('leaves paused time out of elapsed and the finished duration', () => {
    const at = (t: string) => new Date(`2026-12-09T${t}Z`)
    let s = startSession(SOURCE, at('10:00:00'), counterId())
    s = pauseSession(s, at('10:10:00'))
    expect(elapsedSec(s, at('10:30:00').getTime())).toBe(600)
    expect(pauseSession(s, at('10:20:00'))).toBe(s)
    s = resumeSession(s, at('10:30:00'))
    expect(s).toMatchObject({ pausedAt: null, pausedSec: 1200 })
    expect(elapsedSec(s, at('10:35:00').getTime())).toBe(900)
    expect(finishSession(s, at('10:40:00')).durationSec).toBe(1200)
  })

  it('finishing while paused stops the clock at the pause', () => {
    const s = pauseSession(startSession(SOURCE, new Date('2026-12-09T10:00:00Z'), counterId()), new Date('2026-12-09T10:05:00Z'))
    const w = finishSession(s, new Date('2026-12-09T11:00:00Z'))
    expect(w.durationSec).toBe(300)
    expect(w.pausedAt).toBeNull()
  })

  it('drops exercises with no done sets', () => {
    expect(finishSession(startSession(SOURCE, new Date(), counterId())).exercises).toEqual([])
  })
})

describe('lastPerformance / previousSet', () => {
  const workout = (name: string, weightKg: number, exerciseId?: string): Workout => ({
    id: name + weightKg,
    name: 'w',
    routineId: null,
    dayId: null,
    startedAt: '',
    pausedAt: null,
    pausedSec: 0,
    finishedAt: '',
    durationSec: 0,
    exercises: [{ id: 'x', exerciseId, name, restSec: 90, sets: [{ id: 's', weightKg, reps: 5, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true }] }],
  })

  it('falls back to name matching for legacy workouts, newest first', () => {
    const history = [workout('Squat', 100), workout('bench', 70), workout('Bench', 60)]
    expect(lastPerformance(history, { name: ' BENCH ' })?.[0]?.weightKg).toBe(70)
    expect(lastPerformance(history, { exerciseId: 'bench', name: 'Bench' })?.[0]?.weightKg).toBe(70)
    expect(lastPerformance(history, { name: 'Deadlift' })).toBeNull()
  })

  it('matches by id when both sides have one', () => {
    const history = [workout('Bench', 80, 'other'), workout('Bench', 60, 'bench')]
    expect(lastPerformance(history, { exerciseId: 'bench', name: 'Bench' })?.[0]?.weightKg).toBe(60)
  })

  it('matches by position within the set kind', () => {
    const mk = (id: string, weightKg: number, kind: 'normal' | 'warmup') => ({ id, weightKg, reps: 10, durationSec: null, distanceM: null, kind, rir: null, isDone: true })
    const last = [mk('a', 60, 'normal')]
    expect(previousSet(last, last, 0)?.id).toBe('a')
    expect(previousSet(last, [mk('x', 0, 'normal'), mk('y', 0, 'normal')], 1)).toBeNull()
    expect(previousSet(null, last, 0)).toBeNull()
    // A warm-up added in front doesn't shift working set 1 onto it.
    const now = [mk('w', 20, 'warmup'), mk('n', 0, 'normal')]
    expect(previousSet(last, now, 1)?.id).toBe('a')
    expect(previousSet(last, now, 0)).toBeNull()
  })
})

describe('rest timer', () => {
  it('counts down from a deadline and adjusts without going below now', () => {
    const rest = startRest('ex1', 'Bench', 90, 0)
    expect(restRemainingSec(rest, 30_000)).toBe(60)
    expect(restRemainingSec(adjustRest(rest, 15, 30_000), 30_000)).toBe(75)
    expect(restRemainingSec(adjustRest(rest, -120, 30_000), 30_000)).toBe(0)
  })

  it('rests half as long after a warm-up set', () => {
    expect(restSecAfter({ restSec: 300 }, { kind: 'warmup' })).toBe(150)
    expect(restSecAfter({ restSec: 75 }, { kind: 'warmup' })).toBe(38)
    expect(restSecAfter({ restSec: 300 }, { kind: 'normal' })).toBe(300)
    expect(restSecAfter({ restSec: 300 }, { kind: 'drop' })).toBe(300)
  })

  it('never shows more than the total when the clock lags behind the start', () => {
    const rest = startRest('ex1', 'Bench', 300, 10_000)
    expect(restRemainingSec(rest, 9_200)).toBe(300)
  })

  it('progress fraction follows adjustments', () => {
    const rest = startRest('ex1', 'Bench', 90, 0)
    expect(restFraction(rest, 45_000)).toBe(0.5)
    const longer = adjustRest(rest, 30, 45_000) // 75s left of 120s
    expect(longer.totalSec).toBe(120)
    expect(restFraction(longer, 45_000)).toBeCloseTo(75 / 120)
    // Clamped at now: only the 45s that were left come off the total.
    expect(adjustRest(rest, -120, 45_000).totalSec).toBe(45)
  })
})

describe('parseBoundedNumber', () => {
  it('clamps, rounds integers and maps empty to null', () => {
    expect(parseBoundedNumber('', 10, true)).toBeNull()
    expect(parseBoundedNumber('12', 10, true)).toBe(10)
    expect(parseBoundedNumber('2.6', 10, true)).toBe(3)
    expect(parseBoundedNumber('-1', 10, false)).toBe(0)
  })
})

describe('formatDuration', () => {
  it('formats m:ss and h:mm:ss', () => {
    expect(formatDuration(65)).toBe('1:05')
    expect(formatDuration(3725)).toBe('1:02:05')
  })
})

describe('replaceSessionExercise', () => {
  it('swaps the exercise, keeps ticked sets, and PREVIOUS follows the new exercise', () => {
    const base = addExercises(startSession(null, new Date(), counterId()), [{ exerciseId: 'a', name: 'A' }], 90, () => 'e1')
    const s = updateSet(base, 'e1', 'e1', { durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true })
    const next = replaceSessionExercise(s, 'e1', { exerciseId: 'b', name: 'B' })
    expect(next.exercises[0]).toEqual({ ...s.exercises[0], exerciseId: 'b', name: 'B' })
    const history = [
      { exercises: [{ exerciseId: 'b', name: 'B', sets: [{ id: 'x', weightKg: 50, reps: 5, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true }] }] },
    ] as unknown as Workout[]
    expect(lastPerformance(history, nth(next.exercises, 0))?.[0]?.weightKg).toBe(50)
  })
})

describe('reorderSessionExercises', () => {
  it('moves an exercise to the drop target', () => {
    const picks = [
      { exerciseId: 'a', name: 'A' },
      { exerciseId: 'b', name: 'B' },
    ]
    const s = addExercises(startSession(null), picks, 120, counterId())
    const ids = s.exercises.map((e) => e.id)
    expect(reorderSessionExercises(s, nth(ids, 1), nth(ids, 0)).exercises.map((e) => e.name)).toEqual(['B', 'A'])
  })
})

describe('sessionStats', () => {
  it('counts only ticked sets toward volume and set count', () => {
    const s = addExercises(startSession(null), [{ exerciseId: 'a', name: 'A' }], 90, counterId())
    const ex = nth(s.exercises, 0)
    const withTwo = addSet(s, ex.id, () => 'extra')
    const [first, second] = [nth(nth(withTwo.exercises, 0).sets, 0), nth(nth(withTwo.exercises, 0).sets, 1)]
    let next = updateSet(withTwo, ex.id, first.id, { weightKg: 50, reps: 5, isDone: true })
    next = updateSet(next, ex.id, second.id, { weightKg: 100, reps: 5, isDone: false })
    expect(sessionStats(next)).toEqual({ volumeKg: 250, doneSets: 1 })
  })
})

describe('formatWorkoutTime', () => {
  it('shows seconds, minutes, then hours + minutes', () => {
    expect(formatWorkoutTime(45)).toBe('45s')
    expect(formatWorkoutTime(31 * 60 + 20)).toBe('31min')
    expect(formatWorkoutTime(3900)).toBe('1h 5min')
  })
})

describe('cleanEditedWorkout', () => {
  it('drops blank sets and empty exercises, marks the rest done', () => {
    const blank = { id: 'b', weightKg: null, reps: null, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: false }
    const filled = { ...blank, id: 'f', weightKg: 60, reps: 5 }
    const w = {
      exercises: [
        { id: 'e1', name: 'A', restSec: 90, sets: [blank, filled] },
        { id: 'e2', name: 'B', restSec: 90, sets: [blank] },
      ],
    } as unknown as Workout
    const out = cleanEditedWorkout(w)
    expect(out.exercises.map((e) => e.id)).toEqual(['e1'])
    expect(out.exercises[0]?.sets).toEqual([{ ...filled, isDone: true }])
  })
})

describe('insertSet (undo a set delete)', () => {
  const base = () => addSet(addSet(addExercises(startSession(null), [{ exerciseId: 'a', name: 'A' }], 90, counterId()), 'id1', counterId()), 'id1')

  it('puts the set back where it was', () => {
    const s = base()
    const ids = nth(s.exercises, 0).sets.map((x) => x.id)
    const second = nth(nth(s.exercises, 0).sets, 1)
    const removed = removeSet(s, 'id1', second.id)
    expect(nth(insertSet(removed, 'id1', 1, second).exercises, 0).sets.map((x) => x.id)).toEqual(ids)
  })

  it('does not duplicate a set that is already there, and clamps the position', () => {
    const s = base()
    const first = nth(nth(s.exercises, 0).sets, 0)
    expect(insertSet(s, 'id1', 0, first)).toEqual(s)
    const removed = removeSet(s, 'id1', first.id)
    expect(insertSet(removed, 'id1', 9, first).exercises[0]?.sets.at(-1)?.id).toBe(first.id)
  })
})

describe('withDuration (editing a saved workout)', () => {
  const workout = { ...finishSession(startSession(null, new Date('2026-12-10T10:00:00Z'))), durationSec: 3725 }

  it('sets the time and moves the finish to match', () => {
    const w = withDuration(workout, 5400)
    expect(w.durationSec).toBe(5400)
    expect(w.finishedAt).toBe('2026-12-10T11:30:00.000Z')
  })

  it('clamps to 0..MAX_WORKOUT_SEC', () => {
    expect(withDuration(workout, -5).durationSec).toBe(0)
    expect(withDuration(workout, 99 * 3600).durationSec).toBe(MAX_WORKOUT_SEC)
  })
})
