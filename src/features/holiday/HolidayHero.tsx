import confetti from 'canvas-confetti'
import { useState, type MouseEvent, type ReactNode } from 'react'
import { useTranslation } from '@/core/i18n'
import { Pressable } from '@/ui'
import type { Holiday } from './holidayLogic'
import { useHoliday } from './holidayStore'
import { Scene } from './scenes/Scene'

/** Data colours for the tap burst (canvas needs literals, not theme tokens). */
const BURST_COLORS = {
  christmas: ['#e02b3a', '#2f9e62', '#ffffff'],
  newYear: ['#f3c969', '#ff5fa2', '#5fd4ff'],
  lunarNewYear: ['#f6c453', '#ffb3c4', '#e02b20'],
  midAutumn: ['#ffe08a', '#ff7a3d', '#8582d1'],
  halloween: ['#f47a1f', '#7c3aed', '#ffe08a'],
} as const satisfies Record<Holiday, readonly string[]>
const WISHES = ['wish1', 'wish2', 'wish3'] as const

const cheer = (holiday: Holiday, { currentTarget }: MouseEvent<HTMLElement>) => {
  const box = currentTarget.getBoundingClientRect()
  void confetti({
    particleCount: 45,
    spread: 80,
    startVelocity: 24,
    scalar: 0.8,
    origin: { x: (box.left + box.width / 2) / window.innerWidth, y: (box.top + box.height / 3) / window.innerHeight },
    colors: [...BURST_COLORS[holiday]],
    disableForReducedMotion: true,
    zIndex: 15,
  })
}

type Props = {
  /** Page header and whatever else sits on the picture. */
  readonly children: ReactNode
  /** Adds the greeting and the lifter; tapping them starts another set and brings a new wish. */
  readonly greeting?: boolean
}

/** Puts a page's header on today's holiday scene; on ordinary days just the header. */
export const HolidayHero = ({ children, greeting = false }: Props) => {
  const { t } = useTranslation()
  const holiday = useHoliday()

  const [sets, setSets] = useState(0)

  if (!holiday) return children
  const wish = WISHES[sets % WISHES.length] ?? 'wish1'
  return (
    <div className="holiday-hero relative -mx-4 mb-4 overflow-hidden rounded-b-3xl px-4 pb-4 text-fg sm:mx-0 sm:max-w-lg">
      <Scene holiday={holiday} set={greeting ? sets : null} />
      <div aria-hidden className="absolute inset-0 bg-linear-to-r from-white/50 via-white/25 via-50% to-transparent to-65% mask-b-from-65% mask-b-to-85% dark:from-black/45 dark:via-black/20" />
      <div className="relative dark:text-shadow-md">{children}</div>
      {greeting && (
        <Pressable
          data-no-ripple
          onClick={(e) => {
            cheer(holiday, e)
            setSets(sets + 1)
          }}
          className="relative flex h-36 w-full items-center rounded-2xl text-left"
        >
          <span className="w-1/2 space-y-1 dark:text-shadow-md">
            <span className="block text-2xl leading-tight font-bold text-balance">{t(`holiday.${holiday}.title`)}</span>
            <span aria-live="polite" className="block min-h-10 text-sm font-medium">
              {t(`holiday.${holiday}.${wish}`)}
            </span>
          </span>
        </Pressable>
      )}
    </div>
  )
}
