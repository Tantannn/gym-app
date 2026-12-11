import { Flame } from 'lucide-react'
import { useEffect, useRef } from 'react'
import {
  flameTier,
  nextFlameTier,
  weekRangeLabel,
  weeksSinceFirst,
  weekStreak,
  type StreakStatus,
  type WeekStreak,
} from '../../../progress/calendarLogic'
import { weeklyTotals } from '../../../progress/progressLogic'
import type { Workout } from '../../../types'
import { TIER_LOOK } from './flameLook'
import { StreakFlame } from './StreakFlame'

/** Weeks visible at once; older ones are a swipe away. */
const WEEKS_VISIBLE = 8

const daysLeftInWeek = (now: Date) => 7 - ((now.getDay() + 6) % 7)

const MESSAGE = {
  lit: () => 'This week is done. Come back next week to keep it burning!',
  atRisk: (s, now) => {
    const left = daysLeftInWeek(now)
    return `Work out this week to keep your ${s.current}-week streak. ${left} day${left === 1 ? '' : 's'} left.`
  },
  none: () => 'Work out this week to light a new streak.',
} as const satisfies Record<StreakStatus, (s: WeekStreak, now: Date) => string>

/** Duolingo-style streak in weeks: flame, count, and every week since the first workout (swipe for older). */
export const StreakCard = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const stripRef = useRef<HTMLOListElement>(null)
  const now = new Date()
  const streak = weekStreak(workouts, now)
  const weeks = weeklyTotals(workouts, now, weeksSinceFirst(workouts, now, WEEKS_VISIBLE))
  const tier = flameTier(streak.current)
  const next = nextFlameTier(streak.current)
  const look = TIER_LOOK[tier.tier]

  // Open at "Now" (the right end) whenever the number of weeks changes.
  useEffect(() => {
    const strip = stripRef.current
    if (strip) strip.scrollLeft = strip.scrollWidth
  }, [weeks.length])

  return (
    <div className="rounded-xl bg-surface p-4">
      <div className="flex items-center gap-4">
        <StreakFlame status={streak.status} tier={tier.tier} />
        <div className="flex-1">
          <p className={`text-4xl leading-none font-bold tabular-nums ${streak.status === 'none' ? 'text-muted' : look.text}`}>
            {streak.current}
          </p>
          <p className="mt-1 font-semibold">week streak</p>
          {streak.current > 0 && <p className={`text-xs font-semibold tracking-wide uppercase ${look.text}`}>{tier.label}</p>}
        </div>
        <div className="text-right">
          <p className="text-xs text-muted">Best</p>
          <p className="font-semibold tabular-nums">
            {streak.best} week{streak.best === 1 ? '' : 's'}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">
        {MESSAGE[streak.status](streak, now)}
        {streak.current > 0 && next && ` ${next.label} at ${next.minWeeks} weeks: ${next.minWeeks - streak.current} to go.`}
      </p>

      <ol
        ref={stripRef}
        aria-label={`Weekly streak, ${weeks.length} weeks`}
        className="mt-4 grid snap-x snap-mandatory auto-cols-[12.5%] grid-flow-col overflow-x-auto pb-1 [scrollbar-width:thin]"
      >
        {weeks.map((w, i) => {
          const current = i === weeks.length - 1
          const trained = w.workouts > 0
          const label = weekRangeLabel(w.time)
          return (
            <li
              key={w.time}
              aria-label={`Week of ${new Date(w.time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${trained ? 'trained' : 'missed'}`}
              className="flex snap-end flex-col items-center gap-1"
            >
              <span
                aria-hidden
                className={`flex size-8 items-center justify-center rounded-full ${
                  trained ? 'bg-fire/15' : current ? 'border-2 border-dashed border-fire/50' : 'bg-surface-2'
                }`}
              >
                {trained && <Flame className="size-5 fill-fire text-fire" strokeWidth={1.5} />}
              </span>
              <span aria-hidden className={`text-center text-[10px] leading-tight whitespace-nowrap tabular-nums ${current ? 'font-semibold text-fg' : 'text-muted'}`}>
                {current ? 'Now' : label.days}
                <br />
                {current ? `${label.days} ${label.months}` : label.months}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
