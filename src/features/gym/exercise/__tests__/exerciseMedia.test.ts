import { describe, expect, it } from 'vitest'
import type { CustomExercise } from '../../types'
import { EXERCISE_LIBRARY } from '../exerciseLibrary'
import { EXERCISE_MEDIA } from '../exerciseMedia.generated'
import { photoUrls, resolveExerciseMedia } from '../exerciseMedia'

const custom: CustomExercise = { id: 'c1', name: 'My Row', muscle: 'back', equipment: 'cable', createdAt: '2026-01-01' }

describe('EXERCISE_MEDIA', () => {
  it('covers every library exercise with at least one primary muscle', () => {
    for (const e of EXERCISE_LIBRARY) {
      expect(EXERCISE_MEDIA[e.id].primary.length, e.id).toBeGreaterThan(0)
    }
  })

  it('never lists a muscle as both primary and secondary', () => {
    for (const [id, m] of Object.entries(EXERCISE_MEDIA)) {
      expect(m.secondary.filter((r) => m.primary.includes(r)), id).toEqual([])
    }
  })
})

describe('resolveExerciseMedia', () => {
  it('finds library exercises by id', () => {
    expect(resolveExerciseMedia({ exerciseId: 'squat-barbell', name: 'whatever' }, []).photo).toBe('Barbell_Squat')
  })

  it('falls back to the library name for history logged before ids', () => {
    expect(resolveExerciseMedia({ name: 'bench press (barbell)' }, []).primary).toEqual(['chest'])
  })

  it('maps a custom exercise to its coarse muscle, without a photo', () => {
    expect(resolveExerciseMedia({ exerciseId: 'c1', name: 'My Row' }, [custom])).toEqual({
      photo: null,
      primary: ['upper-back', 'lower-back'],
      secondary: [],
    })
  })

  it('returns empty media for unknown exercises', () => {
    expect(resolveExerciseMedia({ exerciseId: 'legacy:foo', name: 'foo' }, [])).toEqual({ photo: null, primary: [], secondary: [] })
  })
})

describe('photoUrls', () => {
  it('builds start and end frame URLs pinned to a commit', () => {
    const [start, end] = photoUrls('Plank')
    expect(start).toMatch(/^https:\/\/cdn\.jsdelivr\.net\/gh\/yuhonas\/free-exercise-db@[0-9a-f]{40}\/exercises\/Plank\/0\.jpg$/)
    expect(end).toMatch(/\/Plank\/1\.jpg$/)
  })
})
