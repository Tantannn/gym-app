import { motion } from 'motion/react'
import { formatDuration, restFraction, restRemainingSec, type Rest } from '../sessionLogic'
import { REST_STEP_SEC } from '../../types'
import { useTick } from '@/core/useTick'
import { useTranslation } from '@/core/i18n'

type Props = {
  readonly rest: Rest
  readonly onAdjust: (deltaSec: number) => void
  readonly onSkip: () => void
}

const STEP = 'h-11 w-16 rounded-lg bg-surface-2 text-sm font-medium tabular-nums'

/**
 * Docked at the bottom of the workout screen. Deadline-based, so it stays correct after backgrounding.
 * With the app open, rest-over is silent (restTimer drops the alarm): the bar flashes and bounces instead.
 */
export const RestBar = ({ rest, onAdjust, onSkip }: Props) => {
  const { t } = useTranslation()
  const now = useTick(true, rest.endsAt)

  const remaining = restRemainingSec(rest, now)
  const done = remaining === 0

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 400, damping: 36 }}
      // Tint mixed into the surface so it stays opaque: bg-accent/20 let the workout list show through.
      className={`pb-safe fixed inset-x-0 bottom-0 z-30 border-t transition-colors duration-300 ${done ? 'border-accent bg-[color-mix(in_oklab,var(--color-accent)_20%,var(--color-surface))]' : 'border-line bg-surface'}`}
    >
      {/* Ticks once a second; the 1s linear transition makes it glide between ticks. */}
      <div className="h-1 bg-surface-2" aria-hidden>
        <div
          className="h-full origin-left bg-accent transition-transform duration-1000 ease-linear"
          style={{ transform: `scaleX(${restFraction(rest, now)})` }}
        />
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <button type="button" onClick={() => onAdjust(-REST_STEP_SEC)} aria-label={t('workout.restBar.less', { n: REST_STEP_SEC })} className={STEP}>
          −{REST_STEP_SEC}
        </button>
        <div role="timer" aria-live="polite" className="min-w-0 flex-1 text-center">
          <motion.span
            key={String(done)}
            initial={done ? { scale: 0.6 } : false}
            animate={done ? { scale: [0.6, 1.15, 1] } : { scale: 1 }}
            transition={{ duration: 0.45 }}
            className={`block text-3xl leading-none font-semibold tabular-nums ${done ? 'animate-pulse text-accent' : ''}`}
          >
            {done ? t('workout.restBar.over') : formatDuration(remaining)}
          </motion.span>
          <span className="block truncate text-xs text-muted">{rest.exerciseName}</span>
        </div>
        <button type="button" onClick={() => onAdjust(REST_STEP_SEC)} aria-label={t('workout.restBar.more', { n: REST_STEP_SEC })} className={STEP}>
          +{REST_STEP_SEC}
        </button>
        <button type="button" onClick={onSkip} className="h-11 rounded-lg bg-accent px-5 font-semibold text-white">
          {done ? t('common.close') : t('common.skip')}
        </button>
      </div>
    </motion.div>
  )
}
