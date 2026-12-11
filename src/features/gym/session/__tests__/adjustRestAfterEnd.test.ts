import { describe, expect, it } from 'vitest'
import { adjustRest, restFraction, restRemainingSec, startRest } from '../sessionLogic'

describe('adjustRest after the rest is over', () => {
  // 60s rest started at 0, so it ended at 60s; +15 tapped 14s later.
  const rest = startRest('ex1', 'Bench', 60, 0)

  it('+15s gives a full 15s from now, not what is left after the overrun', () => {
    const later = adjustRest(rest, 15, 74_000)
    expect(restRemainingSec(later, 74_000)).toBe(15)
  })

  it('starts the bar full again', () => {
    expect(restFraction(adjustRest(rest, 15, 74_000), 74_000)).toBe(1)
  })

  it('-15s on a finished rest stays finished', () => {
    expect(restRemainingSec(adjustRest(rest, -15, 74_000), 74_000)).toBe(0)
  })
})
