import { flameTier, nextFlameTier, weekStreak, type StreakStatus, type WeekStreak } from '../../../../progress/calendarLogic'
import type { Workout } from '../../../../types'
import { TIER_LOOK } from './flameLook'
import { StreakFlame } from './StreakFlame'

const daysLeftInWeek = (now: Date) => 7 - ((now.getDay() + 6) % 7)

const MESSAGE = {
  lit: () => 'This week is done. Come back next week to keep it burning!',
  atRisk: (s, now) => {
    const left = daysLeftInWeek(now)
    return `Work out this week to keep your ${s.current}-week streak. ${left} day${left === 1 ? '' : 's'} left.`
  },
  none: () => 'Work out this week to light a new streak.',
} as const satisfies Record<StreakStatus, (s: WeekStreak, now: Date) => string>

/** Duolingo-style streak in weeks: flame, count, tier, best. The weeks themselves show in the calendar below. */
export const StreakHeader = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const now = new Date()
  const streak = weekStreak(workouts, now)
  const tier = flameTier(streak.current)
  const next = nextFlameTier(streak.current)
  const look = TIER_LOOK[tier.tier]

  return (
    <div>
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
    </div>
  )
}
