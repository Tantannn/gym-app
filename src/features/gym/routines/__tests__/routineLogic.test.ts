import { describe, expect, it } from 'vitest'
import {
  addRoutineSet,
  dayAfterWorkout,
  copyDays,
  duplicateDay,
  exercisesNotInDay,
  fromWorkoutExercises,
  moveDay,
  moveItem,
  removeRoutineSet,
  reorderById,
  replaceRoutineExercise,
  sortRoutines,
  templateToRoutine,
} from '../routineLogic'
import { MAX_SETS, legacyTemplateSchema, type Routine, type RoutineExercise, type WorkoutExercise } from '../../types'

/** Item i, or throw: a missing item fails the test instead of passing through `?.`. */
const nth = <T,>(xs: readonly T[], i: number): T => {
  const v = xs[i]
  if (v === undefined) throw new Error(`no item ${i}`)
  return v
}

const ex = (sets: RoutineExercise['sets']): RoutineExercise => ({
  id: 'e',
  exerciseId: 'x',
  name: 'X',
  restSec: 90,
  sets,
})

describe('moveItem', () => {
  it('moves within bounds and ignores out-of-range moves', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c'])
    expect(moveItem(['a', 'b', 'c'], 2, -2)).toEqual(['c', 'a', 'b'])
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
  })
})

describe('routine sets', () => {
  it('new set copies the previous set', () => {
    expect(addRoutineSet(ex([{ kg: 50, reps: 8, durationSec: null, distanceM: null, kind: 'normal' as const }])).sets).toEqual([
      { kg: 50, reps: 8, durationSec: null, distanceM: null, kind: 'normal' as const },
      { kg: 50, reps: 8, durationSec: null, distanceM: null, kind: 'normal' as const },
    ])
  })
  it('caps at MAX_SETS', () => {
    const full = ex(Array.from({ length: MAX_SETS }, () => ({ kg: 1, reps: 1, durationSec: null, distanceM: null, kind: 'normal' as const })))
    expect(addRoutineSet(full).sets).toHaveLength(MAX_SETS)
  })
  it('removes by index', () => {
    expect(removeRoutineSet(ex([{ kg: 1, reps: 1, durationSec: null, distanceM: null, kind: 'normal' as const }, { kg: 2, reps: 2, durationSec: null, distanceM: null, kind: 'normal' as const }]), 0).sets).toEqual([{ kg: 2, reps: 2, durationSec: null, distanceM: null, kind: 'normal' as const }])
  })
})

describe('templateToRoutine', () => {
  it('makes a one-day routine with per-set targets and library ids, keeping the template id', () => {
    const template = legacyTemplateSchema.parse({
      id: 't1',
      name: 'Push',
      createdAt: '2026-01-01',
      exercises: [
        { id: 'a', name: 'bench press (barbell)', sets: 2, targetReps: 8, targetKg: 60, restSec: 120 },
        { id: 'b', name: 'My Odd Lift', sets: 1, targetReps: 5 },
      ],
    })
    const r = templateToRoutine(template, () => 'day')
    expect(r).toMatchObject({ id: 't1', name: 'Push', createdAt: '2026-01-01' })
    expect(r.days).toHaveLength(1)
    const [bench, odd] = nth(r.days, 0).exercises
    expect(bench).toMatchObject({ exerciseId: 'bench-press-barbell', restSec: 120 })
    expect(bench?.sets).toEqual([
      { kg: 60, reps: 8, durationSec: null, distanceM: null, kind: 'normal' as const },
      { kg: 60, reps: 8, durationSec: null, distanceM: null, kind: 'normal' as const },
    ])
    expect(odd).toMatchObject({ exerciseId: 'legacy:my odd lift', restSec: 90, sets: [{ kg: null, reps: 5, durationSec: null, distanceM: null, kind: 'normal' as const }] })
  })
})

describe('reorderById', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  it('moves the active item to the over position', () => {
    expect(reorderById(items, 'a', 'c').map((i) => i.id)).toEqual(['b', 'c', 'a'])
    expect(reorderById(items, 'c', 'a').map((i) => i.id)).toEqual(['c', 'a', 'b'])
  })
  it('keeps the order for unknown ids', () => {
    expect(reorderById(items, 'a', 'zz').map((i) => i.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('replaceRoutineExercise', () => {
  it('swaps id and name but keeps set targets and rest', () => {
    const e = { ...ex([{ kg: 60, reps: 8, durationSec: null, distanceM: null, kind: 'normal' as const }]), restSec: 120 }
    expect(replaceRoutineExercise(e, { exerciseId: 'y', name: 'Y' })).toEqual({ ...e, exerciseId: 'y', name: 'Y' })
  })
})

const workoutEx = (exerciseId: string | undefined, name: string): WorkoutExercise => ({
  id: `w-${name}`,
  exerciseId,
  name,
  restSec: 60,
  sets: [{ id: 's1', weightKg: 40, reps: 12, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: false }],
})

describe('workout back into a routine', () => {
  it('finds session exercises the day does not have', () => {
    const day = { id: 'd', name: 'Push', exercises: [ex([])] }
    const added = exercisesNotInDay(day, [workoutEx('x', 'X'), workoutEx('squat', 'Squat')])
    expect(added.map((e) => e.name)).toEqual(['Squat'])
  })
  it('copies current sets as targets and skips exercises without an id', () => {
    const out = fromWorkoutExercises([workoutEx('squat', 'Squat'), workoutEx(undefined, 'Old')], () => 'n')
    expect(out).toEqual([
      {
        id: 'n',
        exerciseId: 'squat',
        name: 'Squat',
        restSec: 60,
        sets: [{ kg: 40, reps: 12, durationSec: null, distanceM: null, kind: 'normal' as const }],
      },
    ])
  })
})

describe('sortRoutines', () => {
  const r = (id: string, createdAt: string, sortOrder: number | null): Routine => ({ id, name: id, days: [], createdAt, sortOrder })
  it('puts dragged (indexed) routines first, then by createdAt / creation time', () => {
    const old = r('old', '2026-01-01T00:00:00Z', null)
    const fresh = r('fresh', '2026-06-01T00:00:00Z', Date.parse('2026-06-01T00:00:00Z'))
    const moved = r('moved', '2026-03-01T00:00:00Z', 0)
    expect(sortRoutines([fresh, old, moved]).map((x) => x.id)).toEqual(['moved', 'old', 'fresh'])
  })
})

describe('dayAfterWorkout', () => {
  const set = (weightKg: number, reps: number, isDone = true) => ({ id: `s${weightKg}-${reps}`, weightKg, reps, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone })
  const did = (exerciseId: string, name: string, sets: WorkoutExercise['sets']): WorkoutExercise => ({ id: `w-${name}`, exerciseId, name, restSec: 60, sets })
  const target = (kg: number | null, reps: number | null) => ({ kg, reps, durationSec: null, distanceM: null, kind: 'normal' as const })
  const day = {
    id: 'd',
    name: 'Push',
    exercises: [{ id: 'r1', exerciseId: 'bench', name: 'Bench', restSec: 90, sets: [target(0, 0), target(0, 0)] }],
  }

  const bench = (sets: WorkoutExercise['sets']) => ({ ...did('bench', 'Bench', sets), restSec: 90 })

  it('takes every set as the new targets, unticked and added ones included', () => {
    const out = dayAfterWorkout(day, [bench([set(60, 8), set(60, 6), set(70, 1, false)])])
    expect(out?.updated).toEqual(['Bench'])
    expect(out?.day.exercises[0]).toEqual({ ...day.exercises[0], sets: [target(60, 8), target(60, 6), target(70, 1)] })
  })

  it('drops sets deleted during the workout', () => {
    const out = dayAfterWorkout(day, [bench([set(0, 0)])])
    expect(out?.day.exercises[0]?.sets).toEqual([target(0, 0)])
  })

  it('adds exercises the day lacks, ticked or not, and removes ones taken out', () => {
    const out = dayAfterWorkout(day, [did('fly', 'Fly', [set(10, 10, false)])], () => 'n')
    expect(out?.added).toEqual(['Fly'])
    expect(out?.removed).toEqual(['Bench'])
    expect(out?.day.exercises).toEqual([{ id: 'n', exerciseId: 'fly', name: 'Fly', restSec: 60, sets: [target(10, 10)] }])
  })

  it('follows the workout order', () => {
    const two = { ...day, exercises: [...day.exercises, { id: 'r2', exerciseId: 'curl', name: 'Curl', restSec: 60, sets: [target(0, 0)] }] }
    const out = dayAfterWorkout(two, [did('curl', 'Curl', [set(0, 0)]), bench([set(0, 0), set(0, 0)])])
    expect(out?.reordered).toBe(true)
    expect(out?.day.exercises.map((e) => e.id)).toEqual(['r2', 'r1'])
  })

  it('is null when nothing changed', () => {
    expect(dayAfterWorkout(day, [bench([set(0, 0), set(0, 0, false)])])).toBeNull()
  })
})

describe('duplicateDay / moveDay', () => {
  const day = (id: string, name = id) => ({ id, name, exercises: [ex([{ kg: 50, reps: 8, durationSec: null, distanceM: null, kind: 'normal' as const }])] })
  const routine = (id: string, days: ReturnType<typeof day>[]): Routine => ({ id, name: id, days, createdAt: '2026-01-01T00:00:00Z', sortOrder: null })
  let n = 0
  const ids = () => `n${++n}`

  it('inserts a copy with fresh ids right after the day', () => {
    const next = duplicateDay([day('a', 'Push'), day('b')], 'a', ids)
    expect(next?.map((d) => d.name)).toEqual(['Push', 'Push (copy)', 'b'])
    const [orig, dup] = [nth(next ?? [], 0), nth(next ?? [], 1)]
    expect(dup.id).not.toBe('a')
    expect(nth(dup.exercises, 0).id).not.toBe('e')
    expect(nth(dup.exercises, 0).sets).toEqual(nth(orig.exercises, 0).sets)
  })

  it('copies every day of a routine with fresh ids, names and sets kept', () => {
    const src = [day('a', 'Push'), day('b', 'Pull')]
    const copy = copyDays(src, ids)
    expect(copy.map((d) => d.name)).toEqual(['Push', 'Pull'])
    expect(copy.map((d) => d.id)).not.toContain('a')
    const [copied, original] = [nth(nth(copy, 0).exercises, 0), nth(nth(src, 0).exercises, 0)]
    expect(copied.id).not.toBe(original.id)
    expect(copied.sets).toEqual(original.sets)
  })

  it('returns null for a missing day', () => {
    expect(duplicateDay([day('a')], 'zz', ids)).toBeNull()
  })

  it('moves a day to the end of the other routine, keeping its id', () => {
    const move = moveDay(routine('r1', [day('a'), day('b')]), routine('r2', [day('c')]), 'a')
    expect(move?.fromDays.map((d) => d.id)).toEqual(['b'])
    expect(move?.toDays.map((d) => d.id)).toEqual(['c', 'a'])
  })

  it('refuses a move within one routine or of a missing day', () => {
    const r = routine('r1', [day('a')])
    expect(moveDay(r, r, 'a')).toBeNull()
    expect(moveDay(r, routine('r2', []), 'zz')).toBeNull()
  })
})
