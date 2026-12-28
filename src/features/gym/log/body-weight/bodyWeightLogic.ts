import type { BodyWeight } from '../../types'
import { kgToUnit, type WeightUnit } from '../../weight/weightLogic'

/** Days with a weigh-in needed in a week before its average is worth comparing. */
export const MIN_DAYS_TO_COMPARE = 3

/** Local midnight of a `YYYY-MM-DD` day (Date.parse would read it as UTC). */
const dayStart = (day: string): Date => {
  const [y = 0, m = 1, d = 1] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)

/** Entries of the 7 days ending on `end` (that day included). */
const weekEnding = (entries: readonly BodyWeight[], end: Date): BodyWeight[] => {
  const from = addDays(end, -6).getTime()
  const to = addDays(end, 0).getTime()
  return entries.filter((e) => {
    const time = dayStart(e.id).getTime()
    return time >= from && time <= to
  })
}

const averageKg = (entries: readonly BodyWeight[]): number => entries.reduce((a, e) => a + e.kg, 0) / entries.length

export type BodyWeightPoint = { readonly time: number; readonly kg: number; readonly avgKg: number }

/** Oldest first: each weigh-in with the average of its last 7 days, which evens out water and food. */
export const bodyWeightPoints = (entries: readonly BodyWeight[]): BodyWeightPoint[] =>
  entries
    .map((e) => ({ time: dayStart(e.id).getTime(), kg: e.kg, avgKg: averageKg(weekEnding(entries, dayStart(e.id))) }))
    .sort((a, b) => a.time - b.time)

export type BodyWeightTrend = {
  /** Average of the last 7 days; null without a weigh-in in them. */
  readonly avgKg: number | null
  /** Against the 7 days before; null until both weeks have MIN_DAYS_TO_COMPARE days. */
  readonly changeKg: number | null
}

export const bodyWeightTrend = (entries: readonly BodyWeight[], now: Date): BodyWeightTrend => {
  const week = weekEnding(entries, now)
  const before = weekEnding(entries, addDays(now, -7))
  const comparable = week.length >= MIN_DAYS_TO_COMPARE && before.length >= MIN_DAYS_TO_COMPARE
  return {
    avgKg: week.length > 0 ? averageKg(week) : null,
    changeKg: comparable ? averageKg(week) - averageKg(before) : null,
  }
}

/** "+0.4 kg", "-1.2 kg"; a change that rounds to zero is "0.0 kg", never "-0.0 kg". */
export const formatWeightChange = (kg: number, unit: WeightUnit): string => {
  const rounded = Math.round(kgToUnit(kg, unit) * 10) / 10
  if (rounded === 0) return `0.0 ${unit}`
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)} ${unit}`
}
