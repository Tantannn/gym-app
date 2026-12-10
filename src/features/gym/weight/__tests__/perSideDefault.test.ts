import { describe, expect, it } from 'vitest'
import { perSideAfterAdding } from '../weightLogic'

describe('perSideAfterAdding', () => {
  it('pins added exercises per side when the last choice was per side', () => {
    expect(perSideAfterAdding({ perSide: { squat: true }, perSideForNew: true }, ['leg-press'])).toEqual({
      squat: true,
      'leg-press': true,
    })
  })

  it("keeps an exercise's own earlier choice", () => {
    expect(perSideAfterAdding({ perSide: { curl: false }, perSideForNew: true }, ['curl'])).toBeNull()
  })

  it('changes nothing when the last choice was total', () => {
    expect(perSideAfterAdding({ perSide: {}, perSideForNew: false }, ['leg-press'])).toBeNull()
  })
})
