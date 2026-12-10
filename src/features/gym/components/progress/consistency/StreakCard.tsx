import { Flame } from 'lucide-react'
import { flameTier, nextFlameTier, weekStreak, type StreakStatus, type WeekStreak } from '../../../progress/calendarLogic'
import { weeklyTotals } from '../../../progress/progressLogic'
import type { Workout } from '../../../types'
import { TIER_LOOK } from './flameLook'
import { StreakFlame } from './StreakFlame'

const WEEKS_SHOWN = 8

const daysLeftInWeek = (now: Date) => 7 - ((now.getDay() + 6) % 7)

const MESSAGE = {
  lit: () => 'This week is done. Come back next week to keep it burning!',
  atRisk: (s, now) => {
    const left = daysLeftInWeek(now)
    return `Work out this week to keep your ${s.current}-week streak. ${left} day${left === 1 ? '' : 's'} left.`
  },
  none: () => 'Work out this week to light a new streak.',
} as const satisfies Record<StreakStatus, (s: WeekStreak, now: Date) => string>

const weekLabel = (time: number) => new Date(time).toLocaleDateString(undefined, { day: 'numeric', month: 'numeric' })

/** Duolingo-style streak in weeks: flame, count, and the last 8 weeks as flames or gaps. */
export const StreakCard = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const now = new Date()
  const streak = weekStreak(workouts, now)
  const weeks = weeklyTotals(workouts, now, WEEKS_SHOWN)
  const tier = flameTier(streak.current)
  const next = nextFlameTier(streak.current)
  const look = TIER_LOOK[tier.tier]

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

      <ol aria-label={`Last ${WEEKS_SHOWN} weeks`} className="mt-4 grid grid-cols-8 gap-1">
        {weeks.map((w, i) => {
          const current = i === weeks.length - 1
          const trained = w.workouts > 0
          return (
            <li
              key={w.time}
              aria-label={`Week of ${new Date(w.time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${trained ? 'trained' : 'missed'}`}
              className="flex flex-col items-center gap-1"
            >
              <span
                aria-hidden
                className={`flex size-8 items-center justify-center rounded-full ${
                  trained ? 'bg-fire/15' : current ? 'border-2 border-dashed border-fire/50' : 'bg-surface-2'
                }`}
              >
                {trained && <Flame className="size-5 fill-fire text-fire" strokeWidth={1.5} />}
              </span>
              <span aria-hidden className={`text-[10px] tabular-nums ${current ? 'font-semibold text-fg' : 'text-muted'}`}>
                {current ? 'Now' : weekLabel(w.time)}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
