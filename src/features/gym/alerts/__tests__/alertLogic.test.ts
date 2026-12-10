import { describe, expect, it } from 'vitest'
import { finishReminderAt, formatReminderDelay, needsReschedule, RESCHEDULE_MIN_MS, restChannelFor } from '../alertLogic'

describe('restChannelFor', () => {
  it('picks the channel matching sound and vibration', () => {
    expect(restChannelFor({ restSound: true, restVibrate: true })).toBe('soundVibrate')
    expect(restChannelFor({ restSound: true, restVibrate: false })).toBe('sound')
    expect(restChannelFor({ restSound: false, restVibrate: true })).toBe('vibrate')
  })

  it('schedules nothing when both are off', () => {
    expect(restChannelFor({ restSound: false, restVibrate: false })).toBeNull()
  })
})

describe('finishReminderAt', () => {
  it('fires N hours after the last change', () => {
    expect(finishReminderAt(1_000, 2)).toBe(1_000 + 2 * 3_600_000)
  })

  it('is off at 0 hours', () => {
    expect(finishReminderAt(1_000, 0)).toBeNull()
  })
})

describe('needsReschedule', () => {
  it('always syncs on a fresh start, even to cancel', () => {
    expect(needsReschedule(undefined, null)).toBe(true)
    expect(needsReschedule(undefined, 5)).toBe(true)
  })

  it('schedules, cancels, or stays put', () => {
    expect(needsReschedule(null, null)).toBe(false)
    expect(needsReschedule(null, 5)).toBe(true)
    expect(needsReschedule(5, null)).toBe(true)
  })

  it('ignores moves under a minute so set edits do not spam the native side', () => {
    expect(needsReschedule(0, RESCHEDULE_MIN_MS - 1)).toBe(false)
    expect(needsReschedule(0, RESCHEDULE_MIN_MS)).toBe(true)
  })
})

describe('finish reminder delay', () => {
  it('supports half an hour', () => {
    expect(finishReminderAt(0, 0.5)).toBe(30 * 60_000)
  })

  it('labels minutes under an hour, else hours', () => {
    expect([0, 0.5, 1, 2].map(formatReminderDelay)).toEqual(['Off', '30m', '1h', '2h'])
  })
})
