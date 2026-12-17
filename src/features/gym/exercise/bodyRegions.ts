import type { Muscle } from './exerciseLibrary'

/** Muscle areas drawn on the body map. Finer than `Muscle`, which stays the picker filter. */
export const BODY_REGIONS = [
  'chest',
  'abs',
  'obliques',
  'front-deltoids',
  'back-deltoids',
  'biceps',
  'triceps',
  'forearm',
  'neck',
  'trapezius',
  'upper-back',
  'lower-back',
  'gluteal',
  'quadriceps',
  'hamstring',
  'adductor',
  'abductors',
  'calves',
] as const
export type BodyRegion = (typeof BODY_REGIONS)[number]

export const REGION_LABEL = {
  chest: 'Chest',
  abs: 'Abs',
  obliques: 'Obliques',
  'front-deltoids': 'Front delts',
  'back-deltoids': 'Rear delts',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearm: 'Forearms',
  neck: 'Neck',
  trapezius: 'Traps',
  'upper-back': 'Upper back',
  'lower-back': 'Lower back',
  gluteal: 'Glutes',
  quadriceps: 'Quads',
  hamstring: 'Hamstrings',
  adductor: 'Adductors',
  abductors: 'Abductors',
  calves: 'Calves',
} as const satisfies Record<BodyRegion, string>

/** Best guess for custom exercises, which only store one coarse muscle. */
export const MUSCLE_REGIONS = {
  chest: ['chest'],
  back: ['upper-back', 'lower-back'],
  shoulders: ['front-deltoids', 'back-deltoids'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearms: ['forearm'],
  quads: ['quadriceps'],
  hamstrings: ['hamstring'],
  glutes: ['gluteal'],
  calves: ['calves'],
  abs: ['abs', 'obliques'],
  cardio: [],
  full_body: ['chest', 'upper-back', 'front-deltoids', 'abs', 'gluteal', 'quadriceps', 'hamstring'],
} as const satisfies Record<Muscle, readonly BodyRegion[]>

/** Coarse groups for the weekly summary ("did I hit legs this week?"). */
export const MUSCLE_GROUPS = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core'] as const
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number]

export const GROUP_LABEL = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  arms: 'Arms',
  legs: 'Legs',
  core: 'Core',
} as const satisfies Record<MuscleGroup, string>

export const REGION_GROUP = {
  chest: 'chest',
  abs: 'core',
  obliques: 'core',
  'front-deltoids': 'shoulders',
  'back-deltoids': 'shoulders',
  biceps: 'arms',
  triceps: 'arms',
  forearm: 'arms',
  neck: 'back',
  trapezius: 'back',
  'upper-back': 'back',
  'lower-back': 'back',
  gluteal: 'legs',
  quadriceps: 'legs',
  hamstring: 'legs',
  adductor: 'legs',
  abductors: 'legs',
  calves: 'legs',
} as const satisfies Record<BodyRegion, MuscleGroup>
