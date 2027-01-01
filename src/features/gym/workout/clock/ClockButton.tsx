import { AlarmClock } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { useTick } from '@/core/useTick'
import { Pressable } from '@/ui'
import { formatDuration } from '../sessionLogic'
import { stopwatchSec, timerRemainingSec } from './clockLogic'
import { useClock } from './clockStore'
import { ClockSheet } from './ClockSheet'

/** Header button for the timer and stopwatch; shows the time of the one in use (the timer first). */
export const ClockButton = () => {
  const { t } = useTranslation()
  const { timer, stopwatch } = useClock()
  const now = useTick(timer.kind === 'running' || stopwatch.kind === 'running', timer.kind === 'idle' ? stopwatch : timer)

  const [open, setOpen] = useState(false)

  const sec = (() => {
    if (timer.kind !== 'idle') return timerRemainingSec(timer, now)
    return stopwatch.kind === 'idle' ? null : stopwatchSec(stopwatch, now)
  })()
  const time = sec === null ? null : formatDuration(sec)

  return (
    <>
      <Pressable
        aria-haspopup="dialog"
        aria-label={time ? t('workout.timer.openRunning', { time }) : t('workout.timer.title')}
        onClick={() => setOpen(true)}
        className={`flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-2 font-medium tabular-nums hover:bg-fg/10 ${time ? 'text-accent' : ''} ${timer.kind === 'done' ? 'motion-safe:animate-pulse' : ''}`}
      >
        <AlarmClock className="size-6" aria-hidden />
        {time}
      </Pressable>
      <ClockSheet open={open} onClose={() => setOpen(false)} />
    </>
  )
}
