import { describe, expect, it } from 'vitest'
import { perSideAfterAdding } from '../weightLogic'

describe('perSideAfterAdding', () => {
  it('pins added exercises per side when the last choice was per side', () => {
    expect(perSideAfterAdding({ perSide: { squat: true }, perSideForNew: true }, ['deadlift-barbell'])).toEqual({
      squat: true,
      'deadlift-barbell': true,
    })
  })

  it('never pins non-barbell exercises (a squat choice must not flip new dumbbell curls)', () => {
    expect(perSideAfterAdding({ perSide: {}, perSideForNew: true }, ['bench-press-dumbbell', 'lat-pulldown-cable'])).toBeNull()
  })

  it("keeps an exercise's own earlier choice", () => {
    expect(perSideAfterAdding({ perSide: { 'squat-barbell': false }, perSideForNew: true }, ['squat-barbell'])).toBeNull()
  })

  it('changes nothing when the last choice was total', () => {
    expect(perSideAfterAdding({ perSide: {}, perSideForNew: false }, ['leg-press'])).toBeNull()
  })
})
