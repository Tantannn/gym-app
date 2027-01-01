import { describe, expect, it } from 'vitest'
import { pauseStopwatch, pauseTimer, resumeTimer, runStopwatch, startTimer, stopwatchSec, timerRemainingSec, type Timer } from '../clock/clockLogic'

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
    expect(resumed).toEqual({ kind: 'running', totalSec: 60, endsAt: 140_000 })
  })

  it('pausing or resuming a timer that is over changes nothing', () => {
    const done: Timer = { kind: 'done', totalSec: 60 }
    expect(pauseTimer(done, 0)).toBe(done)
    expect(resumeTimer(done, 0)).toBe(done)
    expect(timerRemainingSec(done, 0)).toBe(0)
  })
})

describe('stopwatch', () => {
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
