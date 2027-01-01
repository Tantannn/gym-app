import { Trophy } from 'lucide-react'
import { formatNumber, useLanguage, useTranslation } from '@/core/i18n'
import { flameTier } from '../../log/calendarLogic'
import { StreakFlame } from '../../log/consistency/StreakFlame'
import { PR_INFO } from '../../log/prLogic'
import { kgToUnit } from '../../weight/weightLogic'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { MuscleSlide } from './MuscleSlide'
import { CountUp } from './slides/CountUp'
import { IconCrowd } from './slides/IconCrowd'
import { MonthBars } from './slides/MonthBars'
import { RankList } from './slides/RankList'
import { SlideFrame } from './slides/SlideFrame'
import { SummaryGrid } from './slides/SummaryGrid'
import { compareVolume, moviesIn, type SlideId, type VolumeComparison, type YearRecap } from './yearLogic'
import { changeVs } from '../report/monthLogic'
import { formatMetric } from '../../log/chart/formatMetric'

const THING_EMOJI = {
  gorilla: '🦍',
  piano: '🎹',
  car: '🚗',
  elephant: '🐘',
  bus: '🚌',
  plane: '✈️',
  whale: '🐋',
  spaceStation: '🛰️',
} as const satisfies Record<VolumeComparison['thing'], string>
const PART_EMOJI = { morning: '🌅', afternoon: '☀️', evening: '🌆', night: '🌙' } as const

type Props = { readonly id: SlideId; readonly recap: YearRecap }

/** One slide of the year story: turns the numbers into the user's words and units. */
export const RecapSlide = ({ id, recap }: Props) => {
  const { t } = useTranslation()
  const lang = useLanguage()
  const { unit } = useWeightPrefs()

  const volume = Math.round(kgToUnit(recap.volumeKg, unit))
  const hours = Math.max(1, Math.round(recap.durationSec / 3600))
  const monthName = (month: number, style: 'long' | 'narrow') => new Date(recap.year, month, 1).toLocaleDateString(lang, { month: style })

  switch (id) {
    case 'intro':
      return (
        <SlideFrame tone="purple" eyebrow={t('recap.intro.eyebrow')} hero={recap.year} unit={t('recap.intro.unit')}>
          <p>{t('recap.intro.note')}</p>
        </SlideFrame>
      )
    case 'workouts': {
      const change = changeVs(recap.workouts, recap.previousWorkouts)
      const movies = moviesIn(recap.durationSec)
      return (
        <SlideFrame
          tone="accent"
          eyebrow={t('recap.workouts.eyebrow')}
          hero={<CountUp value={recap.workouts} format={formatNumber} />}
          unit={t('recap.workouts.unit', { count: recap.workouts })}
        >
          <p>{t('recap.workouts.note', { count: recap.activeDays, hours: formatNumber(hours) })}</p>
          {change !== null && change > 0 && (
            <p className="font-semibold text-success">{t('recap.workouts.more', { n: formatNumber(change), year: recap.year - 1 })}</p>
          )}
          {movies !== null && (
            <>
              <p aria-hidden className="text-6xl">
                🍿
              </p>
              <p>{t('recap.workouts.movies', { n: formatNumber(movies) })}</p>
            </>
          )}
        </SlideFrame>
      )
    }
    case 'volume': {
      const comparison = compareVolume(recap.volumeKg)
      return (
        <SlideFrame tone="fire" eyebrow={t('recap.volume.eyebrow')} hero={<CountUp value={volume} format={formatNumber} />} unit={unit}>
          {comparison && (
            <>
              <IconCrowd icon={THING_EMOJI[comparison.thing]} count={comparison.count} />
              <p>{t(`recap.volume.${comparison.thing}`, { n: formatNumber(comparison.count) })}</p>
            </>
          )}
        </SlideFrame>
      )
    }
    case 'months':
      return (
        <SlideFrame
          tone="success"
          eyebrow={t('recap.months.eyebrow')}
          hero={monthName(recap.busiestMonth, 'long')}
          unit={t('recap.months.unit', { count: recap.months[recap.busiestMonth] ?? 0 })}
        >
          <MonthBars months={recap.months.map((count, i) => ({ label: monthName(i, 'narrow'), count }))} highlight={recap.busiestMonth} />
        </SlideFrame>
      )
    case 'rhythm': {
      // 2023-01-01 was a Sunday, so day 1 + getDay() lands on that weekday.
      const weekday = new Date(2023, 0, 1 + recap.topWeekday).toLocaleDateString(lang, { weekday: 'long' })
      return (
        <SlideFrame tone="gold" eyebrow={t('recap.rhythm.eyebrow')} hero={weekday} unit={t('recap.rhythm.unit')}>
          <p aria-hidden className="text-7xl">
            {PART_EMOJI[recap.topDayPart]}
          </p>
          <p>{t(`recap.rhythm.${recap.topDayPart}`)}</p>
        </SlideFrame>
      )
    }
    case 'lifts':
      return (
        <SlideFrame tone="purple" eyebrow={t('recap.lifts.eyebrow')}>
          <RankList items={recap.topExercises.map((e) => ({ name: e.name, detail: t('recap.lifts.sets', { count: e.sets }) }))} />
        </SlideFrame>
      )
    case 'muscles':
      return <MuscleSlide exercises={recap.exercises} weeks={recap.activeWeeks} />
    case 'records': {
      const { gain } = recap
      return (
        <SlideFrame
          tone="gold"
          eyebrow={t('recap.records.eyebrow')}
          hero={<CountUp value={recap.prs} format={formatNumber} />}
          unit={t('recap.records.unit', { count: recap.prs })}
        >
          {gain && (
            <div className="w-full space-y-1 rounded-2xl bg-fg/10 p-4">
              <p className="flex items-center justify-center gap-2 text-sm text-gold">
                <Trophy className="size-4 shrink-0" aria-hidden />
                {t('recap.records.gain')}
              </p>
              <p className="font-semibold">{gain.name}</p>
              <p className="text-2xl font-bold tabular-nums">
                {formatMetric(PR_INFO[gain.track].kind, gain.from, unit)} → {formatMetric(PR_INFO[gain.track].kind, gain.to, unit)}
              </p>
              <p className="text-sm text-fg/70">{t(`progress.pr.${gain.track}`)}</p>
            </div>
          )}
        </SlideFrame>
      )
    }
    case 'streak': {
      const { tier } = flameTier(recap.bestStreakWeeks)
      return (
        <SlideFrame
          tone="fire"
          eyebrow={t('recap.streak.eyebrow')}
          hero={<CountUp value={recap.bestStreakWeeks} format={formatNumber} />}
          unit={t('recap.streak.unit', { count: recap.bestStreakWeeks })}
        >
          <StreakFlame status="lit" tier={tier} />
          <p className="font-semibold">{t(`history.flame.${tier}`)}</p>
        </SlideFrame>
      )
    }
    case 'summary':
      return (
        <SlideFrame tone="accent" eyebrow={t('recap.summary.eyebrow', { year: recap.year })}>
          <SummaryGrid
            stats={[
              { label: t('recap.summary.workouts'), value: formatNumber(recap.workouts) },
              { label: t('recap.summary.hours'), value: formatNumber(hours) },
              { label: t('recap.summary.volume', { unit }), value: formatNumber(volume) },
              { label: t('recap.summary.sets'), value: formatNumber(recap.sets) },
              { label: t('recap.summary.prs'), value: formatNumber(recap.prs) },
              { label: t('recap.summary.streak'), value: formatNumber(recap.bestStreakWeeks) },
            ]}
          />
          <p>{t('recap.summary.note', { year: recap.year + 1 })}</p>
        </SlideFrame>
      )
  }
}
