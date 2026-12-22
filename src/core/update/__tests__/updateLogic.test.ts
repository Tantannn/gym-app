import { describe, expect, it } from 'vitest'
import { isNewerVersion } from '../updateLogic'

describe('isNewerVersion', () => {
  it('compares numerically, not as text', () => {
    expect(isNewerVersion('1.1.10', '1.1.9')).toBe(true)
    expect(isNewerVersion('v1.2.0', '1.1.9')).toBe(true)
    expect(isNewerVersion('2.0.0', '1.9.9')).toBe(true)
  })

  it('is false when equal or behind', () => {
    expect(isNewerVersion('1.1.5', '1.1.5')).toBe(false)
    expect(isNewerVersion('1.1.4', '1.1.5')).toBe(false)
  })

  it('never claims an update for a tag it cannot read', () => {
    expect(isNewerVersion('nightly', '1.1.5')).toBe(false)
    expect(isNewerVersion('1.2', '1.1.5')).toBe(false)
  })
})
