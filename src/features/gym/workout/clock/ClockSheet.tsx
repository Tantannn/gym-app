import { ChevronDown, Pause, Play, RotateCcw } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Drawer } from 'vaul'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { useTick } from '@/core/useTick'
import { BottomSheet, Button, SegmentedToggle } from '@/ui'
import { AlarmRows } from '../../alerts/alarm/AlarmRows'
import { REST_STEP_SEC } from '../../types'
import { formatDuration } from '../sessionLogic'
import {
  canAdjustTimer,
  formatHundredths,
  MAX_TIMER_SEC,
  MIN_TIMER_SEC,
  stopwatchMs,
  timerFraction,
  timerRemainingSec,
  type Stopwatch,
  type Timer,
} from './clockLogic'
import { adjustTimerBy, beginTimer, resetStopwatch, resetTimer, setTimerLength, toggleStopwatch, toggleTimerPause, useClock } from './clockStore'
import { CountdownBar } from './CountdownBar'
import { DurationPicker } from './DurationPicker'

const TIMER_PRESETS = [60, 120, 180, 300, 600, 1200] as const
/** Same height for the picker and the running time, so Start doesn't move the buttons. */
const BODY = 'flex h-44 flex-col justify-center gap-2'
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
      <div className={BODY}>
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="neutral"
            disabled={!canAdjustTimer(timer, -REST_STEP_SEC, now)}
            onClick={() => adjustTimerBy(-REST_STEP_SEC)}
            aria-label={t('exerciseCard.rest.less', { count: REST_STEP_SEC })}
            className="tabular-nums"
          >
            −{REST_STEP_SEC}
          </Button>
          <Button
            variant="neutral"
            disabled={!canAdjustTimer(timer, REST_STEP_SEC, now)}
            onClick={() => adjustTimerBy(REST_STEP_SEC)}
            aria-label={t('exerciseCard.rest.more', { count: REST_STEP_SEC })}
            className="tabular-nums"
          >
            +{REST_STEP_SEC}
          </Button>
        </div>
        <span role="timer" className={`${BIG_TIME} ${done ? 'text-accent motion-safe:animate-pulse' : ''}`}>{formatDuration(timerRemainingSec(timer, now))}</span>
        <CountdownBar fraction={timerFraction(timer, now)} className="h-2 rounded-full" />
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

/** Hundredths change every frame, so they are written straight to the DOM instead of rendering React 60 times a second. */
const StopwatchTime = ({ stopwatch }: { readonly stopwatch: Stopwatch }) => {
  const secondsRef = useRef<HTMLSpanElement>(null)
  const hundredthsRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    let frame = 0
    const draw = () => {
      const ms = stopwatchMs(stopwatch, Date.now())
      if (secondsRef.current) secondsRef.current.textContent = formatDuration(Math.floor(ms / 1000))
      if (hundredthsRef.current) hundredthsRef.current.textContent = formatHundredths(ms)
      if (stopwatch.kind === 'running') frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [stopwatch])

  return (
    <div role="timer" className={BIG_TIME}>
      <span ref={secondsRef} />
      <span ref={hundredthsRef} className="text-3xl text-muted" />
    </div>
  )
}

const StopwatchTab = ({ stopwatch }: { readonly stopwatch: Stopwatch }) => {
  const { t } = useTranslation()

  const running = stopwatch.kind === 'running'

  const label = { idle: 'workout.timer.start', running: 'workout.clock.pause', paused: 'workout.clock.resume' } as const
  return (
    <>
      <div className={BODY}>
        <StopwatchTime stopwatch={stopwatch} />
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
    <div className="-mx-4 max-h-[80dvh] space-y-4 overflow-y-auto overscroll-contain px-4 pb-4">
      <SegmentedToggle
        size="full"
        aria-label={t('workout.timer.title')}
        options={[
          { value: 'timer', label: t('workout.timer.timer') },
          { value: 'stopwatch', label: t('workout.timer.stopwatch') },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'timer' ? <TimerTab timer={timer} /> : <StopwatchTab stopwatch={stopwatch} />}
      {tab === 'timer' ? (
        <details className="group">
          <summary className="flex h-11 cursor-pointer list-none items-center justify-between rounded-lg px-1 text-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
            {t('workout.timer.alarm')}
            <ChevronDown className="size-5 group-open:rotate-180" aria-hidden />
          </summary>
          <div className="divide-y divide-line overflow-hidden rounded-2xl bg-bg/40">
            <AlarmRows kind="timer" />
          </div>
        </details>
      ) : (
        // As tall as the closed row above, so switching tabs doesn't move the sheet.
        <div className="h-11" aria-hidden />
      )}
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
