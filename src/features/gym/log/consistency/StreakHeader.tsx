import { Snowflake } from 'lucide-react'
import type { TFunction } from 'i18next'
import { useTranslation } from '@/core/i18n'
import { FREEZE_EVERY_WEEKS, flameTier, nextFlameTier, weekStreak, type StreakStatus, type WeekStreak } from '../calendarLogic'
import type { Workout } from '../../types'
import { TIER_LOOK } from './flameLook'
import { StreakFlame } from './StreakFlame'

const daysLeftInWeek = (now: Date) => 7 - ((now.getDay() + 6) % 7)

const MESSAGE = {
  lit: (t) => t('history.streak.lit'),
  atRisk: (t, s, now) => {
    const count = daysLeftInWeek(now)
    if (s.freezes > 0) return t('history.streak.atRiskFreeze', { count })
    return t('history.streak.atRisk', { count, weeks: s.current })
  },
  none: (t) => t('history.streak.none'),
} as const satisfies Record<StreakStatus, (t: TFunction, s: WeekStreak, now: Date) => string>

/** Duolingo-style streak in weeks: flame, count, tier, best. The weeks themselves show in the calendar below. */
export const StreakHeader = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { t } = useTranslation()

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
          <p className="mt-1 font-semibold">{t('history.streak.weekStreak')}</p>
          {streak.current > 0 && (
            <p className={`text-xs font-semibold tracking-wide uppercase ${look.text}`}>{t(`history.flame.${tier.tier}`)}</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs text-muted">{t('history.streak.best')}</p>
          <p className="font-semibold tabular-nums">{t('history.streak.bestWeeks', { count: streak.best })}</p>
          {streak.current > 0 && (
            <p
              className={`mt-2 inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${streak.freezes > 0 ? 'text-accent' : 'text-muted'}`}
              aria-label={t('history.streak.freezesAria', { count: streak.freezes, every: FREEZE_EVERY_WEEKS })}
            >
              <Snowflake className="size-4" aria-hidden />
              {streak.freezes}
            </p>
          )}
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">
        {MESSAGE[streak.status](t, streak, now)}
        {streak.current > 0 &&
          next &&
          ` ${t('history.streak.next', { tier: t(`history.flame.${next.tier}`), weeks: next.minWeeks, left: next.minWeeks - streak.current })}`}
      </p>
    </div>
  )
}
