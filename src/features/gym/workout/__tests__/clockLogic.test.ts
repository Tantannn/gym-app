import { describe, expect, it } from 'vitest'
import {
  adjustTimer,
  formatHundredths,
  MAX_TIMER_SEC,
  pauseStopwatch,
  pauseTimer,
  resumeTimer,
  runStopwatch,
  startTimer,
  stopwatchMs,
  stopwatchSec,
  timerFraction,
  timerRemainingSec,
  type Timer,
} from '../clock/clockLogic'

describe('timer', () => {
  it('counts down and stops at zero', () => {
    const t = startTimer(60, 1_000)
    expect(timerRemainingSec(t, 1_000)).toBe(60)
    expect(timerRemainingSec(t, 31_500)).toBe(30)
    expect(timerRemainingSec(t, 999_000)).toBe(0)
  })

  it('never shows more than the total when the clock reads early', () => {
    expect(timerRemainingSec(startTimer(60, 1_000), 400)).toBe(60)
  })

  it('keeps the time left while paused', () => {
    const paused = pauseTimer(startTimer(60, 0), 20_000)
    expect(timerRemainingSec(paused, 500_000)).toBe(40)
    const resumed = resumeTimer(paused, 100_000)
    expect(resumed).toEqual({ kind: 'running', totalSec: 60, spanSec: 60, endsAt: 140_000 })
  })

  it('pausing or resuming a timer that is over changes nothing', () => {
    const done: Timer = { kind: 'done', totalSec: 60 }
    expect(pauseTimer(done, 0)).toBe(done)
    expect(resumeTimer(done, 0)).toBe(done)
    expect(timerRemainingSec(done, 0)).toBe(0)
  })
})

describe('adjusting a started timer', () => {
  it('moves the end and the bar, but not the length picked', () => {
    const t = adjustTimer(startTimer(60, 0), 15, 30_000)
    expect(t).toEqual({ kind: 'running', totalSec: 60, spanSec: 75, endsAt: 75_000 })
    expect(timerRemainingSec(t, 30_000)).toBe(45)
    expect(timerFraction(t, 30_000)).toBeCloseTo(0.6)
  })

  it('can show more than the length picked', () => {
    expect(timerRemainingSec(adjustTimer(startTimer(60, 0), 15, 0), 0)).toBe(75)
  })

  it('works while paused', () => {
    const t = adjustTimer(pauseTimer(startTimer(60, 0), 20_000), -15, 99_000)
    expect(timerRemainingSec(t, 99_000)).toBe(25)
    expect(timerFraction(t, 99_000)).toBeCloseTo(25 / 45)
  })

  it('never ends the timer, passes the longest one, or revives a finished one', () => {
    const ending = startTimer(60, 0)
    expect(adjustTimer(ending, -15, 45_000)).toBe(ending)
    const longest = startTimer(MAX_TIMER_SEC, 0)
    expect(adjustTimer(longest, 15, 0)).toBe(longest)
    const done: Timer = { kind: 'done', totalSec: 60 }
    expect(adjustTimer(done, 15, 0)).toBe(done)
  })
})

describe('stopwatch', () => {
  it('shows hundredths, cut off so they never run ahead of the seconds', () => {
    const running = runStopwatch({ kind: 'idle' }, 0)
    expect(stopwatchMs(running, 65_439)).toBe(65_439)
    expect(formatHundredths(65_439)).toBe('.43')
    expect(formatHundredths(1_999)).toBe('.99')
    expect(formatHundredths(2_050)).toBe('.05')
  })

  it('does not count paused time', () => {
    const paused = pauseStopwatch(runStopwatch({ kind: 'idle' }, 0), 10_000)
    expect(stopwatchSec(paused, 60_000)).toBe(10)
    expect(stopwatchSec(runStopwatch(paused, 60_000), 65_900)).toBe(15)
  })

  it('starting twice does not restart it', () => {
    const running = runStopwatch({ kind: 'idle' }, 0)
    expect(runStopwatch(running, 5_000)).toBe(running)
  })
})
