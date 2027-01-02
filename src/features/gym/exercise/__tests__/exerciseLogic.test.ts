import { describe, expect, it } from 'vitest'
import { EXERCISE_LIBRARY } from '../exerciseLibrary'
import { alreadyAdded, filterExercises, findLibraryExercise, matchesExercise, replaceMakesDuplicate } from '../exerciseLogic'

describe('exercise library', () => {
  it('has unique ids', () => {
    expect(new Set(EXERCISE_LIBRARY.map((e) => e.id)).size).toBe(EXERCISE_LIBRARY.length)
  })
})

describe('filterExercises', () => {
  it('matches every query word, any order, case-insensitively', () => {
    const names = filterExercises(EXERCISE_LIBRARY, { query: 'barbell BENCH', muscle: null, equipment: null }).map(
      (e) => e.name,
    )
    expect(names).toContain('Bench Press (Barbell)')
    expect(names).toContain('Incline Bench Press (Barbell)')
    expect(names).not.toContain('Bench Press (Dumbbell)')
  })

  it('matches aliases and the muscle group', () => {
    const names = filterExercises(EXERCISE_LIBRARY, { query: 'shoulder fly', muscle: null, equipment: null }).map((e) => e.name)
    expect(names).toContain('Lateral Raise (Dumbbell)')
    expect(names).toContain('Rear Delt Fly (Dumbbell)')
    expect(names).not.toContain('Chest Fly (Dumbbell)')
  })

  it('finds the wide grip pulldown, not the close grip one', () => {
    const names = filterExercises(EXERCISE_LIBRARY, { query: 'wide lat pulldown', muscle: null, equipment: null }).map((e) => e.name)
    expect(names).toEqual(['Lat Pulldown (Cable)'])
  })

  it('filters by muscle and equipment', () => {
    const res = filterExercises(EXERCISE_LIBRARY, { query: '', muscle: 'biceps', equipment: 'cable' })
    expect(res.length).toBeGreaterThan(0)
    expect(res.every((e) => e.muscle === 'biceps' && e.equipment === 'cable')).toBe(true)
  })
})

describe('matchesExercise', () => {
  it('uses ids when both have one, else names', () => {
    expect(matchesExercise({ exerciseId: 'a', name: 'X' }, { exerciseId: 'b', name: 'X' })).toBe(false)
    expect(matchesExercise({ name: ' x ' }, { exerciseId: 'b', name: 'X' })).toBe(true)
  })

  it('finds library entries by exact name', () => {
    expect(findLibraryExercise('squat (barbell)')?.id).toBe('squat-barbell')
    expect(findLibraryExercise('squat')).toBeUndefined()
  })
})

describe('alreadyAdded', () => {
  it('returns picks the list already has, by id or by name for legacy entries', () => {
    const existing = [{ exerciseId: 'bench', name: 'Bench Press' }, { name: 'Old Curl' }]
    const picks = [
      { exerciseId: 'bench', name: 'Bench Press' },
      { exerciseId: 'squat', name: 'Squat' },
      { exerciseId: 'curl', name: 'old curl' },
    ]
    expect(alreadyAdded(picks, existing).map((p) => p.exerciseId)).toEqual(['bench', 'curl'])
  })
})

describe('replaceMakesDuplicate', () => {
  const squat = { exerciseId: 'squat', name: 'Squat' }
  const bench = { exerciseId: 'bench', name: 'Bench' }

  it('warns only when another exercise in the list is the pick', () => {
    expect(replaceMakesDuplicate(bench, squat, [squat, bench])).toBe(true)
    expect(replaceMakesDuplicate({ exerciseId: 'row', name: 'Row' }, squat, [squat, bench])).toBe(false)
  })

  it('does not warn when the pick is the exercise being replaced', () => {
    expect(replaceMakesDuplicate(squat, squat, [squat, bench])).toBe(false)
  })
})
