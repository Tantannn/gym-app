import { Flame, Snowflake } from 'lucide-react'
import { useState } from 'react'
import { DayPicker, type ClassNames, type WeekNumberProps } from 'react-day-picker'
import { vi } from 'react-day-picker/locale'
import { useLanguage, useTranslation, type Language } from '@/core/i18n'
import { dayKey, weekIndex, weekStreak, workoutsByDay } from '../calendarLogic'
import { weekStart } from '../progressLogic'
import type { Workout } from '../../types'
import { WorkoutDetail } from '../history/WorkoutDetail'

const NAV =
  'flex size-10 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent aria-disabled:opacity-30'

/** Tailwind look for react-day-picker (its own stylesheet is not loaded). */
const CALENDAR_CLASSES: Partial<ClassNames> = {
  root: 'w-full',
  months: 'relative',
  nav: 'absolute inset-x-0 top-0 flex justify-between',
  button_previous: NAV,
  button_next: NAV,
  chevron: 'size-5 fill-fg',
  month_caption: 'flex h-10 items-center justify-center font-semibold',
  month_grid: 'mt-2 w-full border-collapse',
  weekday: 'pb-1 text-xs font-normal text-muted',
  day: 'p-0.5 text-center',
  day_button:
    'mx-auto flex size-10 items-center justify-center rounded-full text-muted tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-fg',
  today: '[&>button]:ring-2 [&>button]:ring-accent/60',
  week_number_header: 'w-8 pb-1',
  week_number: 'w-8 p-0.5',
}
type WeekState = 'trained' | 'frozen' | 'current' | 'missed'
/** Keys under `history.calendar`. */
const WEEK_LABEL = {
  trained: 'weekTrained',
  frozen: 'weekFrozen',
  current: 'weekCurrent',
  missed: 'weekMissed',
} as const satisfies Record<WeekState, string>
const WEEK_RING = {
  trained: 'bg-fire/15',
  frozen: 'bg-accent/15',
  current: 'border-2 border-dashed border-fire/50',
  missed: '',
} as const satisfies Record<WeekState, string>
const weekState = (trained: boolean, frozen: boolean, current: boolean): WeekState => {
  if (trained) return 'trained'
  if (frozen) return 'frozen'
  return current ? 'current' : 'missed'
}
const TRAINED_CLASS = '[&>button]:bg-accent [&>button]:font-semibold [&>button]:text-white'

const dayLabel = (d: Date, lang: Language) => d.toLocaleDateString(lang, { weekday: 'short', month: 'short', day: 'numeric' })
const timeLabel = (iso: string, lang: Language) => new Date(iso).toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' })

/** A month of training days, with a flame on each week that counts toward the streak; tap a day for its workout. */
export const TrainingCalendar = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { t } = useTranslation()
  const lang = useLanguage()

  const [month, setMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [pickedDay, setPickedDay] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)

  const now = new Date()
  const byDay = workoutsByDay(workouts)
  const trainedDates = [...byDay.values()].flatMap((list) => list.slice(0, 1)).map((w) => new Date(w.startedAt))
  const monthPrefix = dayKey(month).slice(0, 7)
  const trainedThisMonth = [...byDay.keys()].filter((k) => k.startsWith(monthPrefix)).length
  const picked = pickedDay ? (byDay.get(pickedDay) ?? []) : []

  const thisWeek = weekStart(now).getTime()
  const trainedWeek = (dates: readonly Date[]) => dates.some((d) => byDay.has(dayKey(d)))
  const frozenWeeks = new Set(weekStreak(workouts, now).frozenWeeks)

  // Week column: flame = trained; snowflake = missed but a freeze held the streak; dashed ring = this week, still open.
  const WeekFlame = ({ week, ...th }: WeekNumberProps) => {
    const first = week.days[0]?.date
    if (!first) return <th {...th} scope="row" />
    const trained = trainedWeek(week.days.map((d) => d.date))
    const current = weekStart(first).getTime() === thisWeek
    const frozen = !trained && frozenWeeks.has(weekIndex(first))
    const state = weekState(trained, frozen, current)
    const label = t(`history.calendar.${WEEK_LABEL[state]}`, { date: dayLabel(weekStart(first), lang) })
    return (
      <th {...th} scope="row" aria-label={label}>
        <span
          className={`mx-auto flex size-7 items-center justify-center rounded-full ${WEEK_RING[state]}`}
        >
          {trained && <Flame className="size-4 fill-fire text-fire" strokeWidth={1.5} aria-hidden />}
          {frozen && <Snowflake className="size-4 text-accent" strokeWidth={1.75} aria-hidden />}
        </span>
      </th>
    )
  }

  const pick = (date: Date) => {
    const list = byDay.get(dayKey(date)) ?? []
    const [only, ...rest] = list
    if (only && rest.length === 0) setOpenId(only.id)
    else setPickedDay(only ? dayKey(date) : null)
  }

  return (
    <div>
      <div>
        <DayPicker
          month={month}
          onMonthChange={(m) => {
            setMonth(m)
            setPickedDay(null)
          }}
          endMonth={now}
          locale={lang === 'vi' ? vi : undefined}
          weekStartsOn={1}
          showWeekNumber
          components={{
            WeekNumber: WeekFlame,
            WeekNumberHeader: (th) => (
              <th {...th} aria-label={t('history.calendar.streakWeek')}>
                <Flame className="mx-auto size-3.5 text-muted" aria-hidden />
              </th>
            ),
          }}
          modifiers={{ trained: trainedDates }}
          modifiersClassNames={{ trained: TRAINED_CLASS }}
          onDayClick={(date, mods) => mods.trained && pick(date)}
          labels={{
            labelDayButton: (date) => {
              const n = byDay.get(dayKey(date))?.length ?? 0
              const day = dayLabel(date, lang)
              return n ? t('history.calendar.dayWorkouts', { date: day, count: n }) : day
            },
          }}
          classNames={CALENDAR_CLASSES}
        />
        <p className="mt-2 text-center text-sm text-muted">{t('history.calendar.daysTrained', { count: trainedThisMonth })}</p>

        {picked.length > 1 && (
          <ul className="mt-3 space-y-2 border-t border-line pt-3" aria-label={t('history.calendar.workoutsThatDay')}>
            {picked.map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(w.id)}
                  className="flex h-11 w-full items-center justify-between rounded-lg bg-surface-2 px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="truncate font-medium">{w.name}</span>
                  <span className="text-sm text-muted tabular-nums">{timeLabel(w.startedAt, lang)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {openId && <WorkoutDetail workoutId={openId} onClose={() => setOpenId(null)} />}
    </div>
  )
}
