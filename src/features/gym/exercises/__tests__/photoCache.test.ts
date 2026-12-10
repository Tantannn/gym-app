import { describe, expect, it } from 'vitest'
import { allPhotoUrls, isUnmetered } from '../photoCache'

describe('isUnmetered', () => {
  it('downloads only on Wi-Fi or ethernet with Data Saver off', () => {
    expect(isUnmetered({ type: 'wifi' })).toBe(true)
    expect(isUnmetered({ type: 'ethernet' })).toBe(true)
    expect(isUnmetered({ type: 'cellular' })).toBe(false)
    expect(isUnmetered({ type: 'wifi', saveData: true })).toBe(false)
  })

  it('treats an unknown connection as metered', () => {
    expect(isUnmetered(undefined)).toBe(false)
    expect(isUnmetered({})).toBe(false)
  })
})

describe('allPhotoUrls', () => {
  it('lists start and end photo once each', () => {
    const urls = allPhotoUrls()
    expect(new Set(urls).size).toBe(urls.length)
    expect(urls.length % 2).toBe(0)
    expect(urls.every((u) => /\/[01]\.jpg$/.test(u))).toBe(true)
  })
})
