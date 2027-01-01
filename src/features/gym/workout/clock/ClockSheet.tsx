import { Pause, Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Drawer } from 'vaul'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { useTick } from '@/core/useTick'
import { BottomSheet, Button, SegmentedToggle } from '@/ui'
import { formatDuration } from '../sessionLogic'
import { MAX_TIMER_SEC, MIN_TIMER_SEC, stopwatchSec, timerRemainingSec, type Stopwatch, type Timer } from './clockLogic'
import { beginTimer, resetStopwatch, resetTimer, setTimerLength, toggleStopwatch, toggleTimerPause, useClock } from './clockStore'
import { DurationPicker } from './DurationPicker'

const TIMER_PRESETS = [60, 120, 180, 300, 600, 1200] as const
/** Same height for the picker and the running time, so Start doesn't move the buttons. */
const BODY = 'flex h-32 flex-col justify-center'
const BIG_TIME = 'text-center text-6xl font-semibold tabular-nums'

const TimerTab = ({ timer }: { readonly timer: Timer }) => {
  const { t } = useTranslation()
  const now = useTick(timer.kind === 'running', timer)

  if (timer.kind === 'idle')
    return (
      <>
        <div className={BODY}>
          <DurationPicker sec={timer.totalSec} minSec={MIN_TIMER_SEC} maxSec={MAX_TIMER_SEC} presets={TIMER_PRESETS} onChange={setTimerLength} />
        </div>
        <Button size="lg" variant="primary" onClick={beginTimer} className="w-full">
          <Play className="size-5" aria-hidden /> {t('workout.timer.start')}
        </Button>
      </>
    )

  const done = timer.kind === 'done'
  const paused = timer.kind === 'paused'
  return (
    <>
      <div role="timer" className={BODY}>
        <span className={`${BIG_TIME} ${done ? 'text-accent motion-safe:animate-pulse' : ''}`}>{formatDuration(timerRemainingSec(timer, now))}</span>
        <span role="status" className="h-6 text-center text-muted">
          {done && t('workout.timer.over')}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button size="lg" variant="neutral" onClick={resetTimer}>
          <RotateCcw className="size-5" aria-hidden /> {t('workout.timer.reset')}
        </Button>
        {done ? (
          <Button size="lg" variant="primary" onClick={beginTimer}>
            <Play className="size-5" aria-hidden /> {t('workout.timer.again')}
          </Button>
        ) : (
          <Button size="lg" variant="primary" onClick={toggleTimerPause}>
            {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
            {paused ? t('workout.clock.resume') : t('workout.clock.pause')}
          </Button>
        )}
      </div>
    </>
  )
}

const StopwatchTab = ({ stopwatch }: { readonly stopwatch: Stopwatch }) => {
  const { t } = useTranslation()

  const running = stopwatch.kind === 'running'
  const now = useTick(running, stopwatch)

  const label = { idle: 'workout.timer.start', running: 'workout.clock.pause', paused: 'workout.clock.resume' } as const
  return (
    <>
      <div role="timer" className={BODY}>
        <span className={BIG_TIME}>{formatDuration(stopwatchSec(stopwatch, now))}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button size="lg" variant="neutral" disabled={stopwatch.kind === 'idle'} onClick={resetStopwatch}>
          <RotateCcw className="size-5" aria-hidden /> {t('workout.timer.reset')}
        </Button>
        <Button size="lg" variant="primary" onClick={toggleStopwatch}>
          {running ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
          {t(label[stopwatch.kind])}
        </Button>
      </div>
    </>
  )
}

/** Mounted per opening, so it starts on whichever of the two is in use. */
const ClockPanel = () => {
  const { t } = useTranslation()
  const { timer, stopwatch } = useClock()

  const [tab, setTab] = useState<'timer' | 'stopwatch'>(timer.kind === 'idle' && stopwatch.kind !== 'idle' ? 'stopwatch' : 'timer')

  return (
    <div className="space-y-4 pb-4">
      <div className="flex justify-center">
        <SegmentedToggle
          aria-label={t('workout.timer.title')}
          options={[
            { value: 'timer', label: t('workout.timer.timer') },
            { value: 'stopwatch', label: t('workout.timer.stopwatch') },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>
      {tab === 'timer' ? <TimerTab timer={timer} /> : <StopwatchTab stopwatch={stopwatch} />}
    </div>
  )
}

type Props = { readonly open: boolean; readonly onClose: () => void }

/** Bottom sheet with a countdown and a stopwatch. Closing it leaves both running. */
export const ClockSheet = ({ open, onClose }: Props) => {
  const { t } = useTranslation()
  useBackHandler(onClose, open)

  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <BottomSheet className="px-4">
        <Drawer.Title className="sr-only">{t('workout.timer.title')}</Drawer.Title>
        <Drawer.Description className="sr-only">{t('workout.timer.description')}</Drawer.Description>
        <ClockPanel />
      </BottomSheet>
    </Drawer.Root>
  )
}
