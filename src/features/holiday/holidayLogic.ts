export const HOLIDAYS = ['christmas', 'newYear', 'lunarNewYear', 'midAutumn', 'halloween'] as const
export type Holiday = (typeof HOLIDAYS)[number]

/** Year -> [month, day]. */
type MovingDate = Readonly<Record<number, readonly [number, number] | undefined>>

/**
 * First day of the lunar year. A table, not Intl's Chinese calendar: that one is a day
 * off in some years (2027). In 2030 Vietnam celebrates a day before China; the window covers both.
 */
const LUNAR_NEW_YEAR: MovingDate = {
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
  2031: [1, 23],
  2032: [2, 11],
  2033: [1, 31],
  2034: [2, 19],
  2035: [2, 8],
  2036: [1, 28],
}
/** 15th day of the 8th lunar month. */
const MID_AUTUMN: MovingDate = {
  2027: [9, 15],
  2028: [10, 3],
  2029: [9, 22],
  2030: [9, 12],
  2031: [10, 1],
  2032: [9, 19],
  2033: [9, 8],
  2034: [9, 27],
  2035: [9, 16],
  2036: [10, 4],
}
const DAY_MS = 24 * 3600 * 1000

/** Whole days from `date` (local day) to a month/day of the same year; UTC so DST can't shift it. */
const daysUntil = (date: Date, [month, day]: readonly [number, number]): number =>
  (Date.UTC(date.getFullYear(), month - 1, day) - Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())) / DAY_MS

/** Inside the window around this year's date; false for years the table doesn't know. */
const isNear = (date: Date, table: MovingDate, before: number, after: number): boolean => {
  const day = table[date.getFullYear()]
  if (!day) return false
  const left = daysUntil(date, day)
  return left <= before && left >= -after
}

/** The holiday being celebrated on this local day. Derived from the date, never stored. */
export const holidayOn = (date: Date): Holiday | null => {
  const monthDay = (date.getMonth() + 1) * 100 + date.getDate()
  const between = (from: number, to: number) => monthDay >= from && monthDay <= to
  if (between(1210, 1231)) return 'christmas'
  if (between(101, 103)) return 'newYear'
  if (isNear(date, LUNAR_NEW_YEAR, 7, 7)) return 'lunarNewYear'
  if (isNear(date, MID_AUTUMN, 7, 1)) return 'midAutumn'
  return between(1025, 1031) ? 'halloween' : null
}
