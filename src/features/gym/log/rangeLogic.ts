import type { Workout } from '../types'
import { weekStart, workoutVolume, type WeekTotals } from './progressLogic'

/** Bar size of the overall chart: short ranges per day, longer per week, a year or more per month. */
export type Bucket = 'day' | 'week' | 'month'

export const TIME_RANGES = {
  '7d': { short: '7D', label: '7 days', days: 7, bucket: 'day' },
  '30d': { short: '30D', label: '30 days', days: 30, bucket: 'day' },
  '3m': { short: '3M', label: '3 months', days: 91, bucket: 'week' },
  '6m': { short: '6M', label: '6 months', days: 182, bucket: 'week' },
  '1y': { short: '1Y', label: '1 year', days: 365, bucket: 'month' },
  all: { short: 'All', label: 'All time', days: null, bucket: 'month' },
} as const satisfies Record<string, { short: string; label: string; days: number | null; bucket: Bucket }>
export type TimeRange = keyof typeof TIME_RANGES
export const TIME_RANGE_KEYS = Object.keys(TIME_RANGES) as TimeRange[]

const BUCKET_START = {
  day: (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()),
  week: weekStart,
  month: (d) => new Date(d.getFullYear(), d.getMonth(), 1),
} as const satisfies Record<Bucket, (d: Date) => Date>

const BUCKET_NEXT = {
  day: (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1),
  week: (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7),
  month: (d) => new Date(d.getFullYear(), d.getMonth() + 1, 1),
} as const satisfies Record<Bucket, (d: Date) => Date>

/** First millisecond inside the range (local midnight, today counts as day 1); -Infinity for all time. */
export const rangeStartMs = (now: Date, range: TimeRange): number => {
  const { days } = TIME_RANGES[range]
  if (days === null) return -Infinity
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1)).getTime()
}

export const inRange = (workouts: readonly Workout[], now: Date, range: TimeRange): Workout[] => {
  const from = rangeStartMs(now, range)
  return workouts.filter((w) => Date.parse(w.startedAt) >= from)
}

/** The same number of days just before the range (last 30 days → the 30 before them); null for all time. */
export const inPreviousRange = (workouts: readonly Workout[], now: Date, range: TimeRange): Workout[] | null => {
  const { days } = TIME_RANGES[range]
  if (days === null) return null
  const to = rangeStartMs(now, range)
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (2 * days - 1)).getTime()
  return workouts.filter((w) => {
    const t = Date.parse(w.startedAt)
    return t >= from && t < to
  })
}

/**
 * Totals per bucket from the range start to now, oldest first, empty buckets included.
 * The first bucket is whole, so it may hold a few days from just before the range.
 */
export const rangeTotals = (workouts: readonly Workout[], now: Date, range: TimeRange): WeekTotals[] => {
  const { bucket } = TIME_RANGES[range]
  const earliest = Math.min(...workouts.map((w) => Date.parse(w.startedAt)), now.getTime())
  const from = new Date(Math.max(rangeStartMs(now, range), earliest))
  const starts: number[] = []
  for (let s = BUCKET_START[bucket](from); s <= now; s = BUCKET_NEXT[bucket](s)) starts.push(s.getTime())
  const index = new Map(starts.map((t, i) => [t, i]))
  const totals = starts.map((time) => ({ time, workouts: 0, volumeKg: 0, durationSec: 0 }))
  for (const w of workouts) {
    const i = index.get(BUCKET_START[bucket](new Date(w.startedAt)).getTime())
    if (i === undefined) continue
    const t = totals[i]
    if (!t) continue
    t.workouts += 1
    t.volumeKg += Math.round(workoutVolume(w))
    t.durationSec += w.durationSec
  }
  return totals
}

export type RangeStats = {
  readonly workouts: number
  readonly volumeKg: number
  readonly durationSec: number
  /** Workouts per bucket, one decimal. */
  readonly avgPerBucket: number
}

export const rangeStats = (totals: readonly WeekTotals[]): RangeStats => {
  const workouts = totals.reduce((a, t) => a + t.workouts, 0)
  return {
    workouts,
    volumeKg: totals.reduce((a, t) => a + t.volumeKg, 0),
    durationSec: totals.reduce((a, t) => a + t.durationSec, 0),
    avgPerBucket: totals.length ? Math.round((workouts / totals.length) * 10) / 10 : 0,
  }
}
