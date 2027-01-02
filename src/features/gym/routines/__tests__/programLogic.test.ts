import { describe, expect, it } from 'vitest'
import { trackFor } from '../../log/trackLogic'
import { routineDaySchema } from '../../types'
import { formatTarget, programDays } from '../explore/programLogic'
import { PROGRAMS } from '../explore/programs'

const [ppl] = PROGRAMS

describe('programDays', () => {
  it('fills each day with library exercises and set targets', () => {
    const [push] = programDays(ppl)
    expect(push?.name).toBe('Push')
    expect(push?.exercises[0]).toMatchObject({ exerciseId: 'bench-press-barbell', name: 'Bench Press (Barbell)', restSec: 180 })
    expect(push?.exercises[0]?.sets).toHaveLength(4)
    expect(push?.exercises[0]?.sets[0]).toEqual({ kg: null, reps: 6, durationSec: null, distanceM: null, kind: 'normal' })
  })

  it('gives every day and exercise its own id', () => {
    const ids = PROGRAMS.flatMap((p) => programDays(p)).flatMap((d) => [d.id, ...d.exercises.map((e) => e.id)])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(PROGRAMS)('$id is storable, and each target fits how its exercise is logged', (program) => {
    for (const day of programDays(program)) {
      expect(routineDaySchema.parse(day)).toEqual(day)
      for (const e of day.exercises) {
        const timed = trackFor(e.exerciseId) === 'duration'
        expect(e.sets.every((s) => (s.durationSec !== null) === timed && (s.reps !== null) === !timed)).toBe(true)
      }
    }
  })
})

describe('formatTarget', () => {
  it('shows reps, or minutes and seconds for a timed exercise', () => {
    expect(formatTarget({ exerciseId: 'squat-barbell', sets: 3, target: { reps: 8 }, restSec: 90 })).toBe('3 × 8')
    expect(formatTarget({ exerciseId: 'plank', sets: 3, target: { durationSec: 45 }, restSec: 60 })).toBe('3 × 0:45')
  })
})
