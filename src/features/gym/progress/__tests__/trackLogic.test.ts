import { describe, expect, it } from 'vitest'
import {
  displayToMetres,
  formatDuration,
  formatFeedSet,
  formatPrevious,
  formatSetSummary,
  sideNote,
  metresToDisplay,
  parseDuration,
  trackFor,
} from '../trackLogic'

describe('trackFor', () => {
  it('uses overrides, then cardio/bodyweight rules, else weight × reps', () => {
    expect(trackFor('plank')).toBe('duration')
    expect(trackFor('running')).toBe('distanceDuration')
    expect(trackFor('assault-bike-machine')).toBe('duration')
    expect(trackFor('push-up')).toBe('reps')
    expect(trackFor('bench-press-barbell')).toBe('weightReps')
    expect(trackFor(undefined)).toBe('weightReps')
  })
})

describe('duration', () => {
  it('parses m:ss, h:mm:ss and plain seconds', () => {
    expect(parseDuration('1:30')).toBe(90)
    expect(parseDuration('1:00:05')).toBe(3605)
    expect(parseDuration('45')).toBe(45)
    expect(parseDuration('')).toBeNull()
    expect(parseDuration('1:x')).toBeNull()
  })

  it('formats back', () => {
    expect(formatDuration(90)).toBe('1:30')
    expect(formatDuration(3605)).toBe('1:00:05')
  })
})

describe('distance', () => {
  it('round-trips km and miles', () => {
    expect(displayToMetres(5, 'kg')).toBe(5000)
    expect(metresToDisplay(5000, 'kg')).toBe(5)
    expect(metresToDisplay(displayToMetres(3.1, 'lb'), 'lb')).toBe(3.1)
  })
})

describe('formatSetSummary', () => {
  const s = { weightKg: 60, reps: 8, durationSec: 1500, distanceM: 5000 }
  it('summarises per track', () => {
    expect(formatSetSummary(s, 'weightReps', 'kg')).toBe('60 × 8')
    expect(formatSetSummary(s, 'reps', 'kg')).toBe('× 8')
    expect(formatSetSummary(s, 'duration', 'kg')).toBe('25:00')
    expect(formatSetSummary(s, 'distanceDuration', 'kg')).toBe('5 km · 25:00')
  })
})

describe('formatPrevious', () => {
  const prefs = { unit: 'kg', barKg: 20, perSide: {}, perSideForNew: false, barKgByExercise: {}, platesOff: { kg: [], lb: [] } } as const
  const s = { weightKg: 110, reps: 5, durationSec: null, distanceM: null }
  it('mirrors the weight box: what you type on top, the other value underneath', () => {
    expect(formatPrevious(s, 'weightReps', true, 'perSide', prefs)).toEqual({ main: '45 × 5', sub: '110 total' })
    expect(formatPrevious(s, 'weightReps', true, 'total', prefs)).toEqual({ main: '110 × 5', sub: '45/side' })
  })
  it('keeps the one-line summary for machines and non-weight tracks', () => {
    expect(formatPrevious(s, 'weightReps', false, 'total', prefs)).toEqual({ main: '110 × 5', sub: null })
    expect(formatPrevious(s, 'reps', true, 'perSide', prefs)).toEqual({ main: '× 5', sub: null })
  })
})

describe('sideNote', () => {
  const prefs = { unit: 'kg', barKg: 20, perSide: {}, perSideForNew: false, barKgByExercise: {}, platesOff: { kg: [], lb: [] } } as const
  it('adds per-side plates only for barbell/dumbbell sets with a weight', () => {
    expect(sideNote(60, true, prefs)).toBe(' (20 kg/side)')
    expect(sideNote(60, false, prefs)).toBe('')
    expect(sideNote(null, true, prefs)).toBe('')
  })
})

describe('formatFeedSet', () => {
  const BARBELL = 'bench-press-barbell'
  const MACHINE = 'chest-fly-machine'
  const prefs = { unit: 'kg', barKg: 20, perSide: {}, perSideForNew: false, barKgByExercise: {}, platesOff: { kg: [], lb: [] } } as const
  const set = { weightKg: 100, reps: 5, durationSec: null, distanceM: null }
  it('shows per side only for barbell/dumbbell weight sets when the feed is per side', () => {
    expect(formatFeedSet(set, BARBELL, 'perSide', prefs)).toBe('40/side × 5')
    expect(formatFeedSet(set, BARBELL, 'total', prefs)).toBe('100 × 5')
    expect(formatFeedSet(set, MACHINE, 'perSide', prefs)).toBe('100 × 5')
  })
})
