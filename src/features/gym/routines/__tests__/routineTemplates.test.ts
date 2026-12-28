import { describe, expect, it } from 'vitest'
import { ROUTINE_TEMPLATES, routineNameFor, templateDays } from '../new-routine/routineTemplates'

const [blank, ppl] = ROUTINE_TEMPLATES

describe('templateDays', () => {
  it('makes one empty day per template day, each with its own id', () => {
    let n = 0
    const days = templateDays(ppl, () => `id${++n}`)
    expect(days).toEqual([
      { id: 'id1', name: 'Push', exercises: [] },
      { id: 'id2', name: 'Pull', exercises: [] },
      { id: 'id3', name: 'Legs', exercises: [] },
    ])
  })
})

describe('routineNameFor', () => {
  it('prefers the typed name, trimmed', () => {
    expect(routineNameFor('  My split ', ppl)).toBe('My split')
  })

  it('falls back to the template name, or a generic one for blank', () => {
    expect(routineNameFor('   ', ppl)).toBe('Push/Pull/Legs')
    expect(routineNameFor('', blank)).toBe('New routine')
  })
})
