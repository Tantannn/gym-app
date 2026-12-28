import { describe, expect, it } from 'vitest'
import { EXERCISE_LIBRARY } from '../../exercise/exerciseLibrary'
import { routineDaySchema } from '../../types'
import { allExercises, changeExercise, draftPlans, hasPicks, toRoutineDays } from '../note-import/importDraft'
import { parseRoutineNote } from '../note-import/parseRoutineNote'

const PROSE_NOTE = `The 80kg Bench Plateau Buster (Specialization Block)
Schedule Layout:
Monday: Day 1 (Upper A)
Wednesday: Rest
Day 1: Upper A (Strength Focus / CNS)
Goal: Absolute force output. Rest 3 to 5 minutes between main sets. Do not train to failure (leave 1 rep in the tank).
Standard Bench Press: 3 to 5 sets of 3 to 5 reps
Setup: 45-degree flat-foot stance. Hold breath during the rep (Valsalva).
Heavy Rows (Barbell or Chest-Supported): 4 sets of 6 to 8 reps
Weighted Pull-Ups: 3 sets of 5 to 8 reps
Face Pulls: 3 sets of 15 reps
Day 2: Lower (Maintenance & Work Capacity)
Goal: Leg maintenance and replacing the badminton cardio base. Rest 2 to 3 minutes on lifting.
Squat (Low Bar or High Bar): 1 top set of 3 to 5 reps
Warm up thoroughly, hit one heavy set to maintain size, then move on.
Leg Press (or Bulgarian Split Squats): 2 sets of 8 to 10 reps
Leg Curls: 2 sets of 10 to 12 reps
Zone 2 Cardio: 20 to 30 minutes (Incline treadmill walk or stationary bike)
Keep heart rate moderate (can still hold a conversation). This rebuilds your oxygen capacity for Day 3.
Day 3: Upper B (Hypertrophy Push / Size)
Goal: Sarcoplasmic expansion for triceps and chest. Rest exactly 90 seconds to 2 minutes. Breathe continuously during sets.
Close-Grip Bench Press: 4 sets of 8 to 12 reps
Drop weight to 65-75%. Push close to muscular failure.
Standing Overhead Press: 3 sets of 8 to 12 reps
Dumbbell Rows: 4 sets of 10 to 12 reps
Lat Pulldowns: 3 sets of 10 to 12 reps
Day 4: Upper C (Arms & Shoulders Isolation)
Goal: Pure weak-point hypertrophy. Rest 90 seconds. Maximize the pump and metabolic stress.
Overhead Triceps Extensions (Cable or Dumbbell): 4 sets of 12 to 15 reps
Bicep Curls (Barbell or Dumbbell): 4 sets of 10 to 15 reps
Lateral Raises: 4 sets of 15 reps
Rear Delt Flyes (Cable or Machine): 3 sets of 15 reps`

const BULLET_NOTE = `Day 1 — Bench main
- Flat Bench: top set + 2 back-offs (3–5 reps)
- Standing OHP: 3×5–6 (secondary)
- Weighted Pull-ups: 3×5–6
- Chest-supported Row: 3×8–10
- Triceps: 2×10–12

Day 2 — OHP main
- Standing OHP: top set + 2 back-offs (3–5)
- Close-grip or Incline Bench: 3×6–8 (secondary)
- Pull-ups: 3×6–8
- Lateral Raises: 3×12–15
- Face Pulls: 3×15

Day 3 — Leg maintenance (short)
- Low-bar Squat: 1–2 heavy top sets only (retain)
- RDL or Leg Curl: 2–3 sets
- Bulgarian Split Squat: 2/leg
- Calves + abs

→ Bench 2x (flat + CG/incline), OHP 2x (standing + press-secondary). Both get heavy + volume exposure. Badminton = Day 4.

2 gym days (2 badminton week):

Day 1 — Bench main
- Flat Bench: top + 2 back-offs
- Standing OHP: 3×5–6
- Weighted Pull-ups: 3
- Lateral Raise + Face Pull

Day 2 — OHP main
- Standing OHP: top + 2 back-offs
- Close-grip/Incline Bench: 3×6–8
- Chest-supported Row: 3
- Triceps + Curls: 2 each`

const draft = (note: string) => {
  let n = 0
  return draftPlans(parseRoutineNote(note), EXERCISE_LIBRARY, 'New routine', () => String(++n))
}

/** "exercise id sets×reps" per exercise, per day. */
const summary = (note: string) =>
  draft(note).map((p) => p.days.map((d) => d.exercises.map((e) => `${e.pick?.exerciseId ?? '?'} ${e.sets}x${e.reps ?? '-'}`)))

describe('note import', () => {
  it('reads a prose note: low end of ranges, both alternatives, remarks and cardio skipped', () => {
    expect(summary(PROSE_NOTE)).toEqual([
      [
        [
          'bench-press-barbell 3x3',
          'bent-over-row-barbell 4x6',
          'chest-supported-incline-row-dumbbell 4x6',
          'pull-up 3x5',
          'face-pull-cable 3x15',
        ],
        ['squat-barbell 1x3', 'leg-press-machine 2x8', 'bulgarian-split-squat-dumbbell 2x8', 'lying-leg-curl-machine 2x10'],
        ['close-grip-bench-press-barbell 4x8', 'overhead-press-barbell 3x8', 'row-dumbbell 4x10', 'lat-pulldown-cable 3x10'],
        [
          'overhead-triceps-extension-cable 4x12',
          'overhead-triceps-extension-dumbbell 4x12',
          'bicep-curl-barbell 4x10',
          'bicep-curl-dumbbell 4x10',
          'lateral-raise-dumbbell 4x15',
          'rear-delt-fly-cable 3x15',
          'rear-delt-fly-machine 3x15',
        ],
      ],
    ])
  })

  it('takes title, day names, rest and remarks from the prose note', () => {
    const [plan] = draft(PROSE_NOTE)
    expect(plan?.name).toBe('The 80kg Bench Plateau Buster (Specialization Block)')
    expect(plan?.note).toContain('Monday: Day 1 (Upper A)')
    expect(plan?.days.map((d) => d.name)[0]).toBe('Upper A (Strength Focus / CNS)')
    expect(plan?.days.map((d) => d.restSec)).toEqual([180, 120, 90, 90])
    expect(plan?.days[1]?.note).toContain('Zone 2 Cardio: 20 to 30 minutes')
  })

  it('reads a bullet note and splits it where day numbers restart', () => {
    expect(summary(BULLET_NOTE)).toEqual([
      [
        [
          'bench-press-barbell 3x3',
          'overhead-press-barbell 3x5',
          'pull-up 3x5',
          'chest-supported-incline-row-dumbbell 3x8',
          'triceps-pushdown-cable 2x10',
        ],
        [
          'overhead-press-barbell 3x3',
          'close-grip-bench-press-barbell 3x6',
          'incline-bench-press-barbell 3x6',
          'pull-up 3x6',
          'lateral-raise-dumbbell 3x12',
          'face-pull-cable 3x15',
        ],
        [
          'squat-barbell 1x-',
          'romanian-deadlift-barbell 2x-',
          'lying-leg-curl-machine 2x-',
          'bulgarian-split-squat-dumbbell 2x-',
          'calf-raise 1x-',
          'crunch 1x-',
        ],
      ],
      [
        ['bench-press-barbell 3x-', 'overhead-press-barbell 3x5', 'pull-up 3x-', 'lateral-raise-dumbbell 1x-', 'face-pull-cable 1x-'],
        [
          'overhead-press-barbell 3x-',
          'close-grip-bench-press-barbell 3x6',
          'incline-bench-press-barbell 3x6',
          'chest-supported-incline-row-dumbbell 3x-',
          'triceps-pushdown-cable 2x-',
          'bicep-curl-barbell 2x-',
        ],
      ],
    ])
    expect(draft(BULLET_NOTE).map((p) => p.name)).toEqual(['New routine', '2 gym days (2 badminton week)'])
  })

  it('treats a note without day headers as one day, and reads timed sets', () => {
    const [plan] = draft('Core day\nPlank: 3 x 60s\nBench press 5x5')
    expect(plan?.days).toHaveLength(1)
    expect(plan?.days[0]?.name).toBe('Core day')
    expect(plan?.days[0]?.exercises.map((e) => [e.pick?.exerciseId, e.sets, e.reps, e.durationSec])).toEqual([
      ['plank', 3, null, 60],
      ['bench-press-barbell', 5, 5, null],
    ])
  })

  it('finds nothing in text without exercises', () => {
    expect(parseRoutineNote('')).toEqual([])
    expect(parseRoutineNote('Buy milk\nCall mum: tomorrow')).toEqual([])
  })

  it('leaves unknown exercises out until picked, and saves valid days', () => {
    const plans = draft('Day 1\nMoon Lift: 3x8\nSquat: 3x5')
    const unknown = allExercises(plans).find((e) => e.pick === null)
    expect(unknown?.written).toBe('Moon Lift')
    const names = (ps: typeof plans) => ps.flatMap(toRoutineDays).flatMap((d) => d.exercises.map((e) => e.name))
    expect(names(plans)).toEqual(['Squat (Barbell)'])

    const picked = changeExercise(plans, unknown?.id ?? '', (e) => ({ ...e, pick: { exerciseId: 'x', name: 'X' } }))
    expect(names(picked)).toEqual(['X', 'Squat (Barbell)'])
    expect(names(changeExercise(plans, unknown?.id ?? '', () => null))).toEqual(['Squat (Barbell)'])
    for (const day of picked.flatMap(toRoutineDays)) expect(routineDaySchema.parse(day)).toEqual(day)
  })

  it('does not read a load as the set count', () => {
    expect(summary('Day 1\nBench Press: 80kg 3x5\n- Squat: 100 kg 5x5\nDeadlift 120kg 2x3')).toEqual([
      [['bench-press-barbell 3x5', 'squat-barbell 5x5', 'deadlift-barbell 2x3']],
    ])
  })

  it('caps long timed sets, so the saved routine can be read back', () => {
    const [day] = draft('Day 1\nPlank: 3x9999 min').flatMap(toRoutineDays)
    expect(routineDaySchema.safeParse(day).success).toBe(true)
  })

  it('drops emptied days, keeps days with only unmatched names, and flags plans with no picks', () => {
    const plans = draft('Day 1\nSquat: 3x5\nDay 2\nMoon Lift: 3x8')
    const [squat, moon] = allExercises(plans)
    const [emptied] = changeExercise(plans, squat?.id ?? '', () => null)
    expect(plans.map(hasPicks)).toEqual([true])
    expect(plans.flatMap(toRoutineDays)).toHaveLength(2)
    expect(emptied && hasPicks(emptied)).toBe(false)
    expect(emptied && toRoutineDays(emptied).map((d) => d.note)).toEqual(['Moon Lift: 3x8'])
    expect(changeExercise(plans, moon?.id ?? '', () => null).flatMap(toRoutineDays)).toHaveLength(1)
  })
})
