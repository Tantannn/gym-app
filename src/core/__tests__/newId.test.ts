import { describe, expect, it } from 'vitest'
import { newId } from '../newId'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('newId', () => {
  it('returns a v4 UUID', () => {
    expect(newId()).toMatch(UUID_V4)
  })

  it('still works where randomUUID is missing (plain-HTTP LAN dev server)', () => {
    // Own property shadows the prototype method, like an insecure context.
    Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true })
    try {
      const ids = new Set(Array.from({ length: 50 }, newId))
      expect(ids.size).toBe(50)
      for (const id of ids) expect(id).toMatch(UUID_V4)
    } finally {
      Reflect.deleteProperty(crypto, 'randomUUID')
    }
  })
})
