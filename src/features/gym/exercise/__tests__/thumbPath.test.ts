import { describe, expect, it } from 'vitest'
import { thumbPath } from '../exerciseMedia'

describe('thumbPath', () => {
  it('points at the bundled thumbnail, relative so web and Android assets both resolve it', () => {
    expect(thumbPath('Plank')).toBe('exercise-thumbs/Plank.webp')
  })
})
