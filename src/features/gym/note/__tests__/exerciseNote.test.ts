import { describe, expect, it } from 'vitest'
import { countWords, exerciseNoteDocId, exerciseNoteSchema } from '../../types'

describe('exercise note', () => {
  it('makes a safe doc id from names with slashes (a slash would split the Firestore path)', () => {
    expect(exerciseNoteDocId('seated-row-machine')).toBe('seated-row-machine')
    expect(exerciseNoteDocId('legacy:curl / press')).not.toContain('/')
    expect(exerciseNoteDocId('legacy:a/b')).not.toBe(exerciseNoteDocId('legacy:a b'))
  })

  it('clips long notes and rejects a doc without an exercise', () => {
    const long = Array.from({ length: 300 }, (_, i) => `w${i}`).join(' ')
    expect(countWords(exerciseNoteSchema.parse({ id: 'x', exerciseId: 'x', note: long }).note)).toBe(250)
    expect(exerciseNoteSchema.safeParse({ id: 'x', note: 'seat 4' }).success).toBe(false)
  })
})
