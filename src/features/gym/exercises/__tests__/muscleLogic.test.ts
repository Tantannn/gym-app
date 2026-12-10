import { describe, expect, it } from 'vitest'
import { combinedMedia, groupSets, heatLevels, muscleDistribution } from '../muscleLogic'
import type { WorkoutSet } from '../../types'

const sets = (n: number): WorkoutSet[] =>
  Array.from({ length: n }, (_, i) => ({ id: `s${i}`, weightKg: 60, reps: 5, durationSec: null, distanceM: null, isDone: true }))

// From the dataset: bench = chest (+ front delts, triceps); air squat = quads (+ glutes, hamstrings).
const bench = { exerciseId: 'bench-press-barbell', name: 'Bench Press (Barbell)' }
const squat = { exerciseId: 'air-squat', name: 'Air Squat' }

describe('combinedMedia', () => {
  it('unions muscles; a region primary anywhere is not listed as secondary', () => {
    const m = combinedMedia([bench, squat, { exerciseId: 'tricep-pushdown-cable', name: 'x' }], [])
    expect(m.primary).toEqual(expect.arrayContaining(['chest', 'quadriceps']))
    expect(m.secondary).toEqual(expect.arrayContaining(['front-deltoids', 'gluteal', 'hamstring']))
    for (const r of m.primary) expect(m.secondary).not.toContain(r)
  })
})

describe('muscleDistribution', () => {
  it('counts sets: primary 1, secondary ½; shares sum to 1, largest first', () => {
    const d = muscleDistribution([{ ...bench, sets: sets(4) }], [])
    // chest 4, front delts 2, triceps 2 → 8 total
    expect(d[0]).toEqual({ region: 'chest', sets: 4, share: 0.5 })
    expect(d.find((x) => x.region === 'triceps')?.share).toBe(0.25)
    expect(d.reduce((a, x) => a + x.share, 0)).toBeCloseTo(1)
  })

  it('weights by number of sets across exercises', () => {
    const d = muscleDistribution([{ ...bench, sets: sets(1) }, { ...squat, sets: sets(3) }], [])
    expect(d[0]?.region).toBe('quadriceps')
  })

  it('is empty with no sets', () => {
    expect(muscleDistribution([{ ...bench, sets: [] }], [])).toEqual([])
  })
})

describe('groupSets', () => {
  it('sums regions into fixed groups, untrained groups stay 0', () => {
    const g = groupSets(muscleDistribution([{ ...bench, sets: sets(4) }], []))
    expect(g.map((x) => x.group)).toEqual(['chest', 'back', 'shoulders', 'arms', 'legs', 'core'])
    expect(g.find((x) => x.group === 'chest')?.sets).toBe(4)
    expect(g.find((x) => x.group === 'legs')?.sets).toBe(0)
    expect(g.find((x) => x.group === 'arms')?.sets).toBeGreaterThan(0)
  })
})

describe('heatLevels', () => {
  it('shades relative to the busiest muscle, least trained still visible', () => {
    const levels = heatLevels([
      { region: 'chest', sets: 12, share: 0.6 },
      { region: 'triceps', sets: 6, share: 0.3 },
      { region: 'abs', sets: 0.5, share: 0.1 },
    ])
    expect(levels.get('chest')).toBe(4)
    expect(levels.get('triceps')).toBe(2)
    expect(levels.get('abs')).toBe(1)
    expect(levels.has('biceps')).toBe(false)
  })

  it('is empty with no work', () => {
    expect(heatLevels([]).size).toBe(0)
  })
})
