import type { LibraryExerciseId } from '../../exercise/exerciseLibrary'

export type ProgramExercise = {
  readonly exerciseId: LibraryExerciseId
  readonly sets: number
  readonly target: { readonly reps: number } | { readonly durationSec: number }
  readonly restSec: number
}

/** Ready-made programs for Explore. Names and descriptions are i18n keys; weights stay empty, they depend on the user. */
export const PROGRAMS = [
  {
    id: 'ppl',
    name: 'routines.templates.ppl',
    description: 'routines.explore.about.ppl',
    days: [
      {
        name: 'routines.templateDays.push',
        exercises: [
          { exerciseId: 'bench-press-barbell', sets: 4, target: { reps: 6 }, restSec: 180 },
          { exerciseId: 'seated-overhead-press-dumbbell', sets: 3, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'incline-bench-press-dumbbell', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'lateral-raise-dumbbell', sets: 3, target: { reps: 15 }, restSec: 60 },
          { exerciseId: 'triceps-pushdown-cable', sets: 3, target: { reps: 12 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.pull',
        exercises: [
          { exerciseId: 'bent-over-row-barbell', sets: 4, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'lat-pulldown-cable', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'seated-cable-row-cable', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'face-pull-cable', sets: 3, target: { reps: 15 }, restSec: 60 },
          { exerciseId: 'bicep-curl-dumbbell', sets: 3, target: { reps: 12 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.legs',
        exercises: [
          { exerciseId: 'squat-barbell', sets: 4, target: { reps: 6 }, restSec: 180 },
          { exerciseId: 'romanian-deadlift-barbell', sets: 3, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'leg-press-machine', sets: 3, target: { reps: 10 }, restSec: 120 },
          { exerciseId: 'lying-leg-curl-machine', sets: 3, target: { reps: 12 }, restSec: 60 },
          { exerciseId: 'standing-calf-raise-machine', sets: 4, target: { reps: 15 }, restSec: 60 },
        ],
      },
    ],
  },
  {
    id: 'upperLower',
    name: 'routines.templates.upperLower',
    description: 'routines.explore.about.upperLower',
    days: [
      {
        name: 'routines.templateDays.upper',
        exercises: [
          { exerciseId: 'bench-press-barbell', sets: 3, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'bent-over-row-barbell', sets: 3, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'seated-overhead-press-dumbbell', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'lat-pulldown-cable', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'bicep-curl-dumbbell', sets: 3, target: { reps: 12 }, restSec: 60 },
          { exerciseId: 'triceps-pushdown-cable', sets: 3, target: { reps: 12 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.lower',
        exercises: [
          { exerciseId: 'squat-barbell', sets: 3, target: { reps: 8 }, restSec: 180 },
          { exerciseId: 'romanian-deadlift-barbell', sets: 3, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'leg-extension-machine', sets: 3, target: { reps: 12 }, restSec: 60 },
          { exerciseId: 'lying-leg-curl-machine', sets: 3, target: { reps: 12 }, restSec: 60 },
          { exerciseId: 'standing-calf-raise-machine', sets: 3, target: { reps: 15 }, restSec: 60 },
          { exerciseId: 'plank', sets: 3, target: { durationSec: 45 }, restSec: 60 },
        ],
      },
    ],
  },
  {
    id: 'fullBody',
    name: 'routines.templates.fullBody',
    description: 'routines.explore.about.fullBody',
    days: [
      {
        name: 'routines.templateDays.fullBodyA',
        exercises: [
          { exerciseId: 'squat-barbell', sets: 3, target: { reps: 8 }, restSec: 180 },
          { exerciseId: 'bench-press-barbell', sets: 3, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'bent-over-row-barbell', sets: 3, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'lateral-raise-dumbbell', sets: 3, target: { reps: 15 }, restSec: 60 },
          { exerciseId: 'plank', sets: 3, target: { durationSec: 45 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.fullBodyB',
        exercises: [
          { exerciseId: 'deadlift-barbell', sets: 3, target: { reps: 5 }, restSec: 180 },
          { exerciseId: 'overhead-press-barbell', sets: 3, target: { reps: 8 }, restSec: 120 },
          { exerciseId: 'lat-pulldown-cable', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'bulgarian-split-squat-dumbbell', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'bicep-curl-dumbbell', sets: 3, target: { reps: 12 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.fullBodyC',
        exercises: [
          { exerciseId: 'leg-press-machine', sets: 3, target: { reps: 10 }, restSec: 120 },
          { exerciseId: 'incline-bench-press-dumbbell', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'seated-cable-row-cable', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'hip-thrust-barbell', sets: 3, target: { reps: 10 }, restSec: 120 },
          { exerciseId: 'triceps-pushdown-cable', sets: 3, target: { reps: 12 }, restSec: 60 },
        ],
      },
    ],
  },
  {
    id: 'homeBodyweight',
    name: 'routines.explore.names.homeBodyweight',
    description: 'routines.explore.about.homeBodyweight',
    days: [
      {
        name: 'routines.templateDays.fullBodyA',
        exercises: [
          { exerciseId: 'air-squat', sets: 3, target: { reps: 20 }, restSec: 60 },
          { exerciseId: 'push-up', sets: 3, target: { reps: 12 }, restSec: 90 },
          { exerciseId: 'glute-bridge', sets: 3, target: { reps: 15 }, restSec: 60 },
          { exerciseId: 'pike-push-up', sets: 3, target: { reps: 8 }, restSec: 90 },
          { exerciseId: 'plank', sets: 3, target: { durationSec: 45 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.fullBodyB',
        exercises: [
          { exerciseId: 'glute-bridge', sets: 4, target: { reps: 15 }, restSec: 60 },
          { exerciseId: 'diamond-push-up', sets: 3, target: { reps: 8 }, restSec: 90 },
          { exerciseId: 'air-squat', sets: 3, target: { reps: 20 }, restSec: 60 },
          { exerciseId: 'mountain-climber', sets: 3, target: { reps: 20 }, restSec: 60 },
          { exerciseId: 'side-plank', sets: 3, target: { durationSec: 30 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.fullBodyC',
        exercises: [
          { exerciseId: 'air-squat', sets: 4, target: { reps: 20 }, restSec: 60 },
          { exerciseId: 'decline-push-up', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'frog-pump', sets: 3, target: { reps: 20 }, restSec: 60 },
          { exerciseId: 'calf-raise', sets: 3, target: { reps: 20 }, restSec: 60 },
          { exerciseId: 'dead-bug', sets: 3, target: { reps: 12 }, restSec: 60 },
        ],
      },
    ],
  },
  {
    id: 'homeDumbbell',
    name: 'routines.explore.names.homeDumbbell',
    description: 'routines.explore.about.homeDumbbell',
    days: [
      {
        name: 'routines.templateDays.fullBodyA',
        exercises: [
          { exerciseId: 'goblet-squat-dumbbell', sets: 3, target: { reps: 12 }, restSec: 90 },
          { exerciseId: 'push-up', sets: 3, target: { reps: 12 }, restSec: 90 },
          { exerciseId: 'row-dumbbell', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'lateral-raise-dumbbell', sets: 3, target: { reps: 15 }, restSec: 60 },
          { exerciseId: 'bicep-curl-dumbbell', sets: 3, target: { reps: 12 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.fullBodyB',
        exercises: [
          { exerciseId: 'romanian-deadlift-dumbbell', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'standing-overhead-press-dumbbell', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'reverse-lunge-dumbbell', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'rear-delt-fly-dumbbell', sets: 3, target: { reps: 15 }, restSec: 60 },
          { exerciseId: 'overhead-triceps-extension-dumbbell', sets: 3, target: { reps: 12 }, restSec: 60 },
        ],
      },
      {
        name: 'routines.templateDays.fullBodyC',
        exercises: [
          { exerciseId: 'squat-dumbbell', sets: 3, target: { reps: 12 }, restSec: 90 },
          { exerciseId: 'row-dumbbell', sets: 3, target: { reps: 12 }, restSec: 90 },
          { exerciseId: 'decline-push-up', sets: 3, target: { reps: 10 }, restSec: 90 },
          { exerciseId: 'hammer-curl-dumbbell', sets: 3, target: { reps: 12 }, restSec: 60 },
          { exerciseId: 'calf-raise-dumbbell', sets: 3, target: { reps: 15 }, restSec: 60 },
        ],
      },
    ],
  },
] as const satisfies readonly {
  readonly id: string
  readonly name: string
  readonly description: string
  readonly days: readonly { readonly name: string; readonly exercises: readonly ProgramExercise[] }[]
}[]

export type Program = (typeof PROGRAMS)[number]
