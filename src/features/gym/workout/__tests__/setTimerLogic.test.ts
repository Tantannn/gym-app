import { describe, expect, it } from 'vitest'
import { activeSessionSchema, type ActiveSession } from '../../types'
import { finishSession } from '../sessionLogic'
import { setTimerSec, startSetTimer, stopSetTimer } from '../setTimerLogic'

const set = (id: string, durationSec: number | null, isDone = false) => ({ id, weightKg: null, reps: null, durationSec, distanceM: null, isDone })

const session: ActiveSession = activeSessionSchema.parse({
  id: 'w',
  name: 'Core',
  startedAt: '2026-01-01T10:00:00Z',
  exercises: [{ id: 'e', exerciseId: 'plank', name: 'Plank', sets: [set('a', 60), set('b', null)] }],
})
const times = (s: ActiveSession) => s.exercises.flatMap((e) => e.sets.map((x) => x.durationSec))

describe('set timer', () => {
  it('replaces the target with the counted time and clears itself on stop', () => {
    const stopped = stopSetTimer(startSetTimer(session, 'a', 1_000), 'a', 48_900)
    expect(times(stopped)).toEqual([47, null])
    expect('setTimer' in stopped).toBe(false)
  })

  it('leaves the running timer alone when another set is ticked', () => {
    const running = startSetTimer(session, 'a', 0)
    expect(stopSetTimer(running, 'b', 5_000)).toBe(running)
  })

  it('saves the running set when another one starts', () => {
    const next = startSetTimer(startSetTimer(session, 'a', 0), 'b', 30_000)
    expect(times(next)).toEqual([30, null])
    expect(next.setTimer).toEqual({ setId: 'b', startedAt: 30_000 })
  })

  it('survives a reload', () => {
    const running = startSetTimer(session, 'a', 7)
    expect(activeSessionSchema.parse(JSON.parse(JSON.stringify(running))).setTimer).toEqual({ setId: 'a', startedAt: 7 })
  })

  it('never reaches the saved workout', () => {
    expect('setTimer' in finishSession(startSetTimer(session, 'a', 0))).toBe(false)
  })

  it('never counts below zero when the clock moves back', () => {
    expect(setTimerSec(5_000, 1_000)).toBe(0)
  })
})
