import { Timestamp } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'
import { isTombstone, latestServerStamp, planDelta } from '../deltaSync'

const ts = (seconds: number, nanoseconds = 0) => new Timestamp(seconds, nanoseconds)

describe('latestServerStamp', () => {
  it('picks the newest confirmed stamp, down to nanoseconds', () => {
    const docs = [
      { pending: false, updatedAt: ts(100) },
      { pending: false, updatedAt: ts(200, 5) },
      { pending: false, updatedAt: ts(200, 1) },
    ]
    expect(latestServerStamp(docs)).toEqual(ts(200, 5))
  })

  it('ignores pending writes and unstamped (older) docs', () => {
    const docs = [
      { pending: true, updatedAt: ts(999) },
      { pending: false, updatedAt: null },
      { pending: false, updatedAt: undefined },
      { pending: false, updatedAt: ts(50) },
    ]
    expect(latestServerStamp(docs)).toEqual(ts(50))
  })

  it('is null when nothing is stamped yet', () => {
    expect(latestServerStamp([{ pending: false, updatedAt: undefined }])).toBeNull()
  })
})

describe('planDelta', () => {
  it('downloads everything the first time on a device', () => {
    expect(planDelta(false, 10, ts(5))).toEqual({ kind: 'full' })
  })

  it('downloads everything when the cache was wiped', () => {
    expect(planDelta(true, 0, null)).toEqual({ kind: 'full' })
  })

  it('asks only for changes after the newest cached doc', () => {
    expect(planDelta(true, 10, ts(5))).toEqual({ kind: 'since', after: ts(5) })
  })

  it('uses the epoch when cached docs predate stamps', () => {
    expect(planDelta(true, 10, null)).toEqual({ kind: 'since', after: Timestamp.fromMillis(0) })
  })
})

describe('isTombstone', () => {
  it('only matches deleted: true', () => {
    expect(isTombstone({ deleted: true })).toBe(true)
    expect(isTombstone({ deleted: false })).toBe(false)
    expect(isTombstone({ name: 'Bench' })).toBe(false)
  })
})
