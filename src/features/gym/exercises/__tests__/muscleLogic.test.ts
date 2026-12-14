import { describe, expect, it } from 'vitest'
import { combinedMedia, groupSets, heatLevels, muscleDistribution } from '../muscleLogic'
import type { WorkoutSet } from '../../types'

const sets = (n: number): WorkoutSet[] =>
  Array.from({ length: n }, (_, i) => ({ id: `s${i}`, weightKg: 60, reps: 5, durationSec: null, distanceM: null, kind: 'normal' as const, rir: null, isDone: true }))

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
  it('shades by sets per week: a light week looks light, least trained still visible', () => {
    const shares = [
      { region: 'chest', sets: 12, share: 0.6 },
      { region: 'triceps', sets: 6, share: 0.3 },
      { region: 'abs', sets: 0.5, share: 0.1 },
    ] as const
    const week = heatLevels(shares, 1)
    expect(week.get('chest')).toBe(3) // 12/week: 10–14
    expect(week.get('triceps')).toBe(2) // 6/week: 5–9
    expect(week.get('abs')).toBe(1)
    expect(week.has('biceps')).toBe(false)
    // Same sets over 4 weeks is only 3/week for chest.
    expect(heatLevels(shares, 4).get('chest')).toBe(1)
    // Under a week isn't scaled up.
    expect(heatLevels(shares, 0.5).get('chest')).toBe(3)
  })

  it('is empty with no work', () => {
    expect(heatLevels([], 1).size).toBe(0)
  })
})
