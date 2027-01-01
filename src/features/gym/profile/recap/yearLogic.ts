import { weekStreak } from '../../log/calendarLogic'
import { prEvents, type PrEvent } from '../../log/prLogic'
import { workoutVolume } from '../../log/progressLogic'
import type { Track } from '../../log/trackLogic'
import { normalizeExerciseName } from '../../exercise/exerciseLogic'
import type { Workout } from '../../types'
import { doneSets, topExercises, type TopExercise } from '../report/monthLogic'

const DAY_MS = 24 * 3600 * 1000
const TOP_LIFTS = 5

/** The year to recap: this year in December, last year in January, nothing otherwise. */
export const recapYearFor = (now: Date): number | null => {
  switch (now.getMonth()) {
    case 11:
      return now.getFullYear()
    case 0:
      return now.getFullYear() - 1
    default:
      return null
  }
}

export const workoutsInYear = (workouts: readonly Workout[], year: number): Workout[] =>
  workouts.filter((w) => new Date(w.startedAt).getFullYear() === year)

/** Finished years with workouts, newest first, without the one recapYearFor already features. */
export const pastRecapYears = (workouts: readonly Workout[], now: Date): number[] => {
  const years = new Set(workouts.map((w) => new Date(w.startedAt).getFullYear()))
  return [...years].filter((y) => y < now.getFullYear() && y !== recapYearFor(now)).sort((a, b) => b - a)
}

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night'

export const dayPart = (hour: number): DayPart => {
  if (hour < 4 || hour >= 21) return 'night'
  if (hour < 11) return 'morning'
  return hour < 17 ? 'afternoon' : 'evening'
}

/** One exercise's record at the start and end of the year, in its track's unit. */
export type Gain = { readonly name: string; readonly track: Track; readonly from: number; readonly to: number }

/** The exercise whose record grew most, relative to where it started. */
export const biggestGain = (events: readonly PrEvent[]): Gain | null => {
  const gains = new Map<string, Gain>()
  for (const e of events) {
    const key = e.exercise.exerciseId ?? normalizeExerciseName(e.exercise.name)
    gains.set(key, { name: e.exercise.name.trim(), track: e.track, from: gains.get(key)?.from ?? e.previous, to: e.value })
  }
  return [...gains.values()].reduce<Gain | null>((top, g) => (!top || g.to / g.from > top.to / top.from ? g : top), null)
}

/** Things to compare the year's volume with, lightest first. Rough real-world weights. */
const COMPARISONS = [
  { thing: 'gorilla', kg: 160 },
  { thing: 'piano', kg: 400 },
  { thing: 'car', kg: 1500 },
  { thing: 'elephant', kg: 6000 },
  { thing: 'bus', kg: 12_000 },
  { thing: 'plane', kg: 42_000 },
  { thing: 'whale', kg: 150_000 },
  { thing: 'spaceStation', kg: 420_000 },
] as const
/** Enough of them to look like a crowd. */
const MIN_COUNT = 5
export type VolumeComparison = { readonly thing: (typeof COMPARISONS)[number]['thing']; readonly count: number }

/** The heaviest thing the volume equals at least MIN_COUNT of; null for a very light year. */
export const compareVolume = (volumeKg: number): VolumeComparison | null => {
  const match = COMPARISONS.findLast((c) => volumeKg >= c.kg * MIN_COUNT)
  return match ? { thing: match.thing, count: Math.floor(volumeKg / match.kg) } : null
}

const MOVIE_SEC = 2 * 3600

/** Training time as two-hour movies; null below two. */
export const moviesIn = (durationSec: number): number | null => {
  const movies = Math.floor(durationSec / MOVIE_SEC)
  return movies >= 2 ? movies : null
}

/** How many items fall in each of `size` slots. */
const tally = (slots: readonly number[], size: number): number[] => {
  const counts = Array.from({ length: size }, () => 0)
  for (const s of slots) counts[s] = (counts[s] ?? 0) + 1
  return counts
}
/** First slot holding the highest count. */
const peak = (counts: readonly number[]) => counts.indexOf(Math.max(...counts))

export type YearRecap = {
  readonly year: number
  readonly workouts: number
  readonly previousWorkouts: number
  readonly activeDays: number
  readonly durationSec: number
  readonly volumeKg: number
  readonly sets: number
  /** Workouts per month, January first. */
  readonly months: readonly number[]
  readonly busiestMonth: number
  /** As Date.getDay(): 0 = Sunday. */
  readonly topWeekday: number
  readonly topDayPart: DayPart
  readonly topExercises: readonly TopExercise[]
  readonly prs: number
  readonly gain: Gain | null
  readonly bestStreakWeeks: number
  readonly exercises: Workout['exercises']
  /** From the first to the last workout, so a late start isn't averaged over the whole year. */
  readonly activeWeeks: number
}

/** `all` is the whole history: records are judged against earlier years too. null = nothing logged that year. */
export const yearRecap = (all: readonly Workout[], year: number): YearRecap | null => {
  const workouts = workoutsInYear(all, year)
  if (workouts.length === 0) return null
  const starts = workouts.map((w) => new Date(w.startedAt))
  const times = starts.map((d) => d.getTime())
  const months = tally(starts.map((d) => d.getMonth()), 12)
  const hours = tally(starts.map((d) => d.getHours()), 24)
  const perPart = { morning: 0, afternoon: 0, evening: 0, night: 0 }
  hours.forEach((n, hour) => (perPart[dayPart(hour)] += n))
  const parts = ['morning', 'afternoon', 'evening', 'night'] as const
  const prs = prEvents(all).filter((e) => new Date(e.startedAt).getFullYear() === year)
  return {
    year,
    workouts: workouts.length,
    previousWorkouts: workoutsInYear(all, year - 1).length,
    activeDays: new Set(starts.map((d) => d.toDateString())).size,
    durationSec: workouts.reduce((n, w) => n + w.durationSec, 0),
    volumeKg: Math.round(workouts.reduce((n, w) => n + workoutVolume(w), 0)),
    sets: workouts.reduce((n, w) => n + doneSets(w), 0),
    months,
    busiestMonth: peak(months),
    topWeekday: peak(tally(starts.map((d) => d.getDay()), 7)),
    topDayPart: parts.reduce((top, p) => (perPart[p] > perPart[top] ? p : top)),
    topExercises: topExercises(workouts, TOP_LIFTS),
    prs: prs.length,
    gain: biggestGain(prs),
    bestStreakWeeks: weekStreak(workouts, new Date(year, 11, 31)).best,
    exercises: workouts.flatMap((w) => w.exercises),
    activeWeeks: Math.max(1, (Math.max(...times) - Math.min(...times)) / (7 * DAY_MS)),
  }
}

export type SlideId = 'intro' | 'workouts' | 'volume' | 'months' | 'rhythm' | 'lifts' | 'muscles' | 'records' | 'streak' | 'summary'

/** Slides in story order, leaving out the ones with nothing to show. */
export const slidesFor = (r: YearRecap): SlideId[] => {
  const slides: readonly (SlideId | false)[] = [
    'intro',
    'workouts',
    r.volumeKg > 0 && 'volume',
    'months',
    'rhythm',
    r.topExercises.length > 0 && 'lifts',
    r.sets > 0 && 'muscles',
    r.prs > 0 && 'records',
    'streak',
    'summary',
  ]
  return slides.filter((s) => s !== false)
}
