import { Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { Popover } from '@/ui'
import { useTranslation } from '@/core/i18n'
import { formatDuration } from '../sessionLogic'

type Props = {
  readonly elapsedSec: number
  readonly startedAt: string
  readonly paused: boolean
  readonly onTogglePause: () => void
  /** The trigger's look: it sits in the sticky header or in the stats row. */
  readonly className: string
}

const startLabel = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

/** Elapsed time as a button; tapping it opens duration, local start time and Pause/Resume. */
export const WorkoutClock = ({ elapsedSec, startedAt, paused, onTogglePause, className }: Props) => {
  const { t } = useTranslation()

  const [anchor, setAnchor] = useState<{ readonly x: number; readonly y: number } | null>(null)

  const time = formatDuration(elapsedSec)
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        aria-label={paused ? t('workout.clock.ariaPaused', { time }) : t('workout.clock.aria', { time })}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setAnchor({ x: r.left, y: r.bottom + 4 })
        }}
        className={`${className} tabular-nums ${paused ? 'animate-pulse' : ''}`}
      >
        {time}
        {paused && <Pause className="ml-1 inline size-4 align-[-2px]" aria-hidden />}
      </button>
      {anchor && (
        <Popover x={anchor.x} y={anchor.y} label={t('workout.clock.label')}onClose={() => setAnchor(null)}>
          <dl className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-sm text-muted">{t('workout.duration')}</dt>
              <dd className="text-2xl font-semibold text-accent tabular-nums">{time}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">{t('workout.clock.started')}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{startLabel(startedAt)}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={onTogglePause}
            className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-surface-2 font-semibold focus-visible:outline-2 focus-visible:outline-accent"
          >
            {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
            {paused ? t('workout.clock.resume') : t('workout.clock.pause')}
          </button>
        </Popover>
      )}
    </>
  )
}
