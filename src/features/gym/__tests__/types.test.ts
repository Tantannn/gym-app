import { describe, expect, it } from 'vitest'
import { copyDay } from '../routines/routineLogic'
import { clipWords, countWords, routineDaySchema, workoutSchema } from '../types'

const stored = { id: 'w', name: 'Push', startedAt: '2026-01-01T10:00:00Z', exercises: [], finishedAt: '2026-01-01T11:00:00Z', durationSec: 3600 }

describe('workout note', () => {
  it('counts words across spaces and line breaks', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('  seat 4\n\npause  at bottom ')).toBe(5)
  })

  it('cuts after the max-th word and keeps the text before it as typed', () => {
    expect(clipWords('a  b\nc d', 3)).toBe('a  b\nc')
    expect(clipWords('a b ', 3)).toBe('a b ')
  })

  it('leaves no note key on older workouts (Firestore rejects undefined fields)', () => {
    expect('note' in workoutSchema.parse(stored)).toBe(false)
  })

  it('leaves no note key on older routine days, and a duplicated day keeps its note', () => {
    const day = routineDaySchema.parse({ id: 'd', name: 'Push' })
    expect('note' in day).toBe(false)
    expect('note' in copyDay(day, 'Copy')).toBe(false)
    expect(copyDay({ ...day, note: 'seat 4' }, 'Copy').note).toBe('seat 4')
  })

  it('clips long notes and drops invalid ones', () => {
    const long = Array.from({ length: 300 }, (_, i) => `w${i}`).join(' ')
    expect(countWords(workoutSchema.parse({ ...stored, note: long }).note ?? '')).toBe(250)
    expect(workoutSchema.parse({ ...stored, note: 5 }).note).toBeUndefined()
  })
})
