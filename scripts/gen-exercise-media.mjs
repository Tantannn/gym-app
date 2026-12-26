// Generates src/features/gym/exercises/exerciseMedia.generated.ts from free-exercise-db
// (https://github.com/yuhonas/free-exercise-db, Unlicense / public domain).
// Run: node scripts/gen-exercise-media.mjs   (needs network; output is committed)
import fs from 'node:fs'

export const DATASET_SHA = '1932bd844ae839ec2d9bcdc95be43f49636ee0d4'
const LIBRARY = new URL('../src/features/gym/exercises/exerciseLibrary.ts', import.meta.url)
const OUT = new URL('../src/features/gym/exercises/exerciseMedia.generated.ts', import.meta.url)

/** Our library id -> dataset id. Hand-picked; a close variant is fine (same movement, muscles). */
const PHOTO = {
  'bench-press-barbell': 'Barbell_Bench_Press_-_Medium_Grip',
  'incline-bench-press-barbell': 'Barbell_Incline_Bench_Press_-_Medium_Grip',
  'decline-bench-press-barbell': 'Decline_Barbell_Bench_Press',
  'bench-press-dumbbell': 'Dumbbell_Bench_Press',
  'incline-bench-press-dumbbell': 'Incline_Dumbbell_Press',
  'decline-bench-press-dumbbell': 'Decline_Dumbbell_Bench_Press',
  'chest-fly-dumbbell': 'Dumbbell_Flyes',
  'incline-chest-fly-dumbbell': 'Incline_Dumbbell_Flyes',
  'chest-fly-machine': 'Butterfly',
  'cable-crossover-cable': 'Cable_Crossover',
  'low-cable-fly-cable': 'Low_Cable_Crossover',
  'chest-press-machine': 'Leverage_Chest_Press',
  'push-up': 'Pushups',
  'incline-push-up': 'Incline_Push-Up',
  'decline-push-up': 'Decline_Push-Up',
  'chest-dip': 'Dips_-_Chest_Version',
  'floor-press-barbell': 'Floor_Press',
  'smith-bench-press-machine': 'Smith_Machine_Bench_Press',
  'deadlift-barbell': 'Barbell_Deadlift',
  'bent-over-row-barbell': 'Bent_Over_Barbell_Row',
  'pendlay-row-barbell': 'Bent_Over_Barbell_Row',
  't-bar-row-barbell': 'T-Bar_Row_with_Handle',
  'row-dumbbell': 'One-Arm_Dumbbell_Row',
  'seated-cable-row-cable': 'Seated_Cable_Rows',
  'seated-cable-row-wide-grip-cable': 'Seated_Cable_Rows',
  'lat-pulldown-cable': 'Wide-Grip_Lat_Pulldown',
  'close-grip-lat-pulldown-cable': 'Close-Grip_Front_Lat_Pulldown',
  'straight-arm-pulldown-cable': 'Straight-Arm_Pulldown',
  'pull-up': 'Pullups',
  'chin-up': 'Chin-Up',
  'inverted-row': 'Inverted_Row',
  'seated-row-machine': 'Leverage_Iso_Row',
  'seated-row-wide-grip-machine': 'Leverage_Iso_Row',
  'lat-pulldown-machine': 'Wide-Grip_Lat_Pulldown',
  'rack-pull-barbell': 'Rack_Pulls',
  'back-extension': 'Hyperextensions_Back_Extensions',
  'good-morning-barbell': 'Good_Morning',
  'single-arm-cable-row-cable': 'Seated_One-arm_Cable_Pulley_Rows',
  'kettlebell-swing-kettlebell': 'One-Arm_Kettlebell_Swings',
  'pullover-dumbbell': 'Bent-Arm_Dumbbell_Pullover',
  'overhead-press-barbell': 'Standing_Military_Press',
  'seated-overhead-press-barbell': 'Seated_Barbell_Military_Press',
  'seated-overhead-press-dumbbell': 'Dumbbell_Shoulder_Press',
  'shoulder-press-dumbbell': 'Dumbbell_Shoulder_Press',
  'arnold-press-dumbbell': 'Arnold_Dumbbell_Press',
  'shoulder-press-machine': 'Machine_Shoulder_Military_Press',
  'lateral-raise-dumbbell': 'Side_Lateral_Raise',
  'lateral-raise-cable': 'Cable_Seated_Lateral_Raise',
  'lateral-raise-machine': 'Side_Lateral_Raise',
  'front-raise-dumbbell': 'Front_Dumbbell_Raise',
  'front-raise-cable': 'Front_Cable_Raise',
  'rear-delt-fly-dumbbell': 'Seated_Bent-Over_Rear_Delt_Raise',
  'rear-delt-fly-machine': 'Reverse_Machine_Flyes',
  'face-pull-cable': 'Face_Pull',
  'upright-row-barbell': 'Upright_Barbell_Row',
  'push-press-barbell': 'Push_Press',
  'shrug-barbell': 'Barbell_Shrug',
  'shrug-dumbbell': 'Dumbbell_Shrug',
  'handstand-push-up': 'Handstand_Push-Ups',
  'band-pull-apart-band': 'Band_Pull_Apart',
  'bicep-curl-barbell': 'Barbell_Curl',
  'ez-bar-curl-barbell': 'EZ-Bar_Curl',
  'bicep-curl-dumbbell': 'Dumbbell_Bicep_Curl',
  'hammer-curl-dumbbell': 'Hammer_Curls',
  'incline-curl-dumbbell': 'Incline_Dumbbell_Curl',
  'concentration-curl-dumbbell': 'Concentration_Curls',
  'preacher-curl-barbell': 'Preacher_Curl',
  'preacher-curl-machine': 'Machine_Preacher_Curls',
  'bicep-curl-cable': 'Standing_Biceps_Cable_Curl',
  'rope-hammer-curl-cable': 'Cable_Hammer_Curls_-_Rope_Attachment',
  'spider-curl-dumbbell': 'Spider_Curl',
  'reverse-curl-barbell': 'Reverse_Barbell_Curl',
  'triceps-pushdown-cable': 'Triceps_Pushdown',
  'rope-pushdown-cable': 'Triceps_Pushdown_-_Rope_Attachment',
  'overhead-triceps-extension-cable': 'Cable_Rope_Overhead_Triceps_Extension',
  'overhead-triceps-extension-dumbbell': 'Standing_Dumbbell_Triceps_Extension',
  'skullcrusher-barbell': 'EZ-Bar_Skullcrusher',
  'skullcrusher-dumbbell': 'Lying_Dumbbell_Tricep_Extension',
  'close-grip-bench-press-barbell': 'Close-Grip_Barbell_Bench_Press',
  'triceps-dip': 'Dips_-_Triceps_Version',
  'bench-dip': 'Bench_Dips',
  'triceps-kickback-dumbbell': 'Tricep_Dumbbell_Kickback',
  'triceps-extension-machine': 'Machine_Triceps_Extension',
  'diamond-push-up': 'Push-Ups_-_Close_Triceps_Position',
  'wrist-curl-barbell': 'Seated_Palm-Up_Barbell_Wrist_Curl',
  'reverse-wrist-curl-barbell': 'Seated_Palms-Down_Barbell_Wrist_Curl',
  'wrist-curl-dumbbell': 'Seated_Dumbbell_Palms-Up_Wrist_Curl',
  'farmers-walk-dumbbell': 'Farmers_Walk',
  'plate-pinch': 'Plate_Pinch',
  'squat-barbell': 'Barbell_Squat',
  'front-squat-barbell': 'Front_Barbell_Squat',
  'goblet-squat-dumbbell': 'Goblet_Squat',
  'hack-squat-machine': 'Hack_Squat',
  'leg-press-machine': 'Leg_Press',
  'leg-extension-machine': 'Leg_Extensions',
  'bulgarian-split-squat-dumbbell': 'Split_Squat_with_Dumbbells',
  'lunge-dumbbell': 'Dumbbell_Lunges',
  'lunge-barbell': 'Barbell_Lunge',
  'walking-lunge-dumbbell': 'Bodyweight_Walking_Lunge',
  'step-up-dumbbell': 'Dumbbell_Step_Ups',
  'smith-squat-machine': 'Smith_Machine_Squat',
  'pistol-squat': 'Kettlebell_Pistol_Squat',
  'air-squat': 'Bodyweight_Squat',
  'sissy-squat': 'Weighted_Sissy_Squat',
  'box-squat-barbell': 'Box_Squat',
  'goblet-squat-kettlebell': 'Goblet_Squat',
  'romanian-deadlift-barbell': 'Romanian_Deadlift',
  'romanian-deadlift-dumbbell': 'Stiff-Legged_Dumbbell_Deadlift',
  'stiff-leg-deadlift-barbell': 'Stiff-Legged_Barbell_Deadlift',
  'lying-leg-curl-machine': 'Lying_Leg_Curls',
  'seated-leg-curl-machine': 'Seated_Leg_Curl',
  'nordic-hamstring-curl': 'Natural_Glute_Ham_Raise',
  'single-leg-romanian-deadlift-dumbbell': 'Kettlebell_One-Legged_Deadlift',
  'glute-ham-raise': 'Glute_Ham_Raise',
  'sumo-deadlift-barbell': 'Sumo_Deadlift',
  'cable-pull-through-cable': 'Pull_Through',
  'hip-thrust-barbell': 'Barbell_Hip_Thrust',
  'hip-thrust-machine': 'Barbell_Hip_Thrust',
  'glute-bridge-barbell': 'Barbell_Glute_Bridge',
  'glute-bridge': 'Butt_Lift_Bridge',
  'cable-kickback-cable': 'One-Legged_Cable_Kickback',
  'hip-abduction-machine': 'Thigh_Abductor',
  'hip-adduction-machine': 'Thigh_Adductor',
  'single-leg-hip-thrust': 'Single_Leg_Glute_Bridge',
  'standing-calf-raise-machine': 'Standing_Calf_Raises',
  'seated-calf-raise-machine': 'Seated_Calf_Raise',
  'calf-raise-dumbbell': 'Standing_Dumbbell_Calf_Raise',
  'calf-raise': 'Standing_Calf_Raises',
  'leg-press-calf-raise-machine': 'Calf_Press_On_The_Leg_Press_Machine',
  'smith-calf-raise-machine': 'Smith_Machine_Calf_Raise',
  crunch: 'Crunches',
  'cable-crunch-cable': 'Cable_Crunch',
  plank: 'Plank',
  'side-plank': 'Side_Bridge',
  'hanging-leg-raise': 'Hanging_Leg_Raise',
  'lying-leg-raise': 'Flat_Bench_Lying_Leg_Raise',
  'ab-wheel-rollout': 'Ab_Roller',
  'russian-twist': 'Russian_Twist',
  'bicycle-crunch': 'Air_Bike',
  'sit-up': 'Sit-Up',
  'mountain-climber': 'Mountain_Climbers',
  'pallof-press-cable': 'Pallof_Press',
  'woodchopper-cable': 'Standing_Cable_Wood_Chop',
  'dead-bug': 'Dead_Bug',
  'crunch-machine': 'Ab_Crunch_Machine',
  running: 'Running_Treadmill',
  'treadmill-machine': 'Jogging_Treadmill',
  'cycling-machine': 'Recumbent_Bike',
  'rowing-machine': 'Rowing_Stationary',
  'elliptical-machine': 'Elliptical_Trainer',
  'stair-climber-machine': 'Stairmaster',
  'jump-rope': 'Rope_Jumping',
  burpee: 'Burpees',
  'jumping-jack': 'Jumping_Jacks',
  'box-jump': 'Front_Box_Jump',
  'battle-ropes': 'Battling_Ropes',
  'assault-bike-machine': 'Fan_Bike',
  'clean-and-jerk-barbell': 'Clean_and_Jerk',
  'power-clean-barbell': 'Power_Clean',
  'snatch-barbell': 'Snatch',
  'kettlebell-clean-kettlebell': 'Kettlebell_Hang_Clean',
  'turkish-get-up-kettlebell': 'Kettlebell_Turkish_Get-Up_Squat_style',
  'sled-push': 'Sled_Push',
  'chest-press-cable': 'Cable_Chest_Press',
  'incline-chest-press-cable': 'Incline_Cable_Chest_Press',
  'incline-chest-press-machine': 'Leverage_Incline_Chest_Press',
  'incline-bench-press-smith-machine': 'Smith_Machine_Incline_Bench_Press',
  'close-grip-bench-press-smith-machine': 'Smith_Machine_Close-Grip_Bench_Press',
  'wide-grip-bench-press-barbell': 'Wide-Grip_Barbell_Bench_Press',
  'chest-supported-incline-row-dumbbell': 'Dumbbell_Incline_Row',
  'bent-over-row-smith-machine': 'Smith_Machine_Bent_Over_Row',
  't-bar-row-machine': 'Lying_T-Bar_Row',
  'high-row-machine': 'Leverage_High_Row',
  'v-bar-lat-pulldown-cable': 'V-Bar_Pulldown',
  'underhand-lat-pulldown-cable': 'Underhand_Cable_Pulldowns',
  'single-arm-lat-pulldown-cable': 'One_Arm_Lat_Pulldown',
  'reverse-grip-bent-over-row-barbell': 'Reverse_Grip_Bent-Over_Rows',
  'rope-straight-arm-pulldown-cable': 'Rope_Straight-Arm_Pulldown',
  'reverse-hyperextension-machine': 'Reverse_Hyperextension',
  'overhead-press-smith-machine': 'Smith_Machine_Overhead_Shoulder_Press',
  'shoulder-press-cable': 'Cable_Shoulder_Press',
  'rear-delt-fly-cable': 'Cable_Rear_Delt_Fly',
  'scaption-dumbbell': 'Dumbbell_Scaption',
  'upright-row-cable': 'Upright_Cable_Row',
  'upright-row-dumbbell': 'Standing_Dumbbell_Upright_Row',
  'upright-row-smith-machine': 'Smith_Machine_Upright_Row',
  'shrug-cable': 'Cable_Shrugs',
  'shrug-machine': 'Leverage_Shrug',
  'shrug-smith-machine': 'Smith_Machine_Behind_the_Back_Shrug',
  'standing-overhead-press-dumbbell': 'Standing_Dumbbell_Press',
  'preacher-curl-cable': 'Cable_Preacher_Curl',
  'reverse-curl-cable': 'Reverse_Cable_Curl',
  'overhead-curl-cable': 'Overhead_Cable_Curl',
  'bicep-curl-machine': 'Machine_Bicep_Curl',
  'zottman-curl-dumbbell': 'Zottman_Curl',
  'seated-curl-dumbbell': 'Seated_Dumbbell_Curl',
  'close-grip-ez-bar-curl-barbell': 'Close-Grip_EZ_Bar_Curl',
  'v-bar-triceps-pushdown-cable': 'Triceps_Pushdown_-_V-Bar_Attachment',
  'reverse-grip-triceps-pushdown-cable': 'Reverse_Grip_Triceps_Pushdown',
  'triceps-dip-machine': 'Dip_Machine',
  'jm-press-barbell': 'JM_Press',
  'overhead-triceps-extension-barbell': 'Standing_Overhead_Barbell_Triceps_Extension',
  'single-arm-triceps-extension-cable': 'Cable_One_Arm_Tricep_Extension',
  'single-arm-triceps-extension-dumbbell': 'Dumbbell_One-Arm_Triceps_Extension',
  'lying-triceps-extension-cable': 'Cable_Lying_Triceps_Extension',
  'hack-squat-barbell': 'Barbell_Hack_Squat',
  'walking-lunge-barbell': 'Barbell_Walking_Lunge',
  'step-up-barbell': 'Barbell_Step_Ups',
  'reverse-lunge-dumbbell': 'Dumbbell_Rear_Lunge',
  'squat-dumbbell': 'Dumbbell_Squat',
  'zercher-squat-barbell': 'Zercher_Squats',
  'split-squat-smith-machine': 'Smith_Single-Leg_Split_Squat',
  'single-leg-extension-machine': 'Single-Leg_Leg_Extension',
  'leg-press-smith-machine': 'Smith_Machine_Leg_Press',
  'stiff-leg-deadlift-smith-machine': 'Smith_Machine_Stiff-Legged_Deadlift',
  'standing-leg-curl-machine': 'Standing_Leg_Curl',
  'calf-press-machine': 'Calf_Press',
  'standing-calf-raise-barbell': 'Standing_Barbell_Calf_Raise',
  'hip-raise-smith-machine': 'Smith_Machine_Hip_Raise',
  'rope-crunch-cable': 'Rope_Crunch',
  'seated-crunch-cable': 'Cable_Seated_Crunch',
  'reverse-crunch-cable': 'Cable_Reverse_Crunch',
  'ab-rollout-barbell': 'Barbell_Ab_Rollout',
  'side-bend-dumbbell': 'Dumbbell_Side_Bend',
  'side-bend-barbell': 'Barbell_Side_Bend',
  'pallof-press-with-rotation-cable': 'Pallof_Press_With_Rotation',
  'russian-twist-cable': 'Cable_Russian_Twists',
}

/** No photo in the dataset: muscles set by hand. [primary, secondary] */
const MANUAL = {
  'landmine-press-barbell': [['front-deltoids'], ['chest', 'triceps']],
  'pike-push-up': [['front-deltoids'], ['triceps', 'chest']],
  'bicep-curl-band': [['biceps'], ['forearm']],
  'dead-hang': [['forearm'], ['upper-back']],
  'belt-squat-machine': [['quadriceps', 'gluteal'], ['adductor', 'hamstring']],
  'frog-pump': [['gluteal'], ['adductor']],
  'clamshell-band': [['abductors', 'gluteal'], []],
  'hollow-hold': [['abs'], ['obliques', 'quadriceps']],
  'dragon-flag': [['abs'], ['obliques', 'lower-back']],
  'decline-sit-up': [['abs'], ['obliques']],
  'thruster-barbell': [['quadriceps', 'front-deltoids', 'gluteal'], ['triceps', 'abs']],
  'thruster-dumbbell': [['quadriceps', 'front-deltoids', 'gluteal'], ['triceps', 'abs']],
  'man-maker-dumbbell': [['chest', 'front-deltoids', 'quadriceps'], ['triceps', 'upper-back', 'abs']],
}

const DATASET_REGIONS = {
  abdominals: ['abs'],
  abductors: ['abductors'],
  adductors: ['adductor'],
  biceps: ['biceps'],
  calves: ['calves'],
  chest: ['chest'],
  forearms: ['forearm'],
  glutes: ['gluteal'],
  hamstrings: ['hamstring'],
  lats: ['upper-back'],
  'lower back': ['lower-back'],
  'middle back': ['upper-back'],
  neck: ['neck'],
  quadriceps: ['quadriceps'],
  traps: ['trapezius'],
  triceps: ['triceps'],
  shoulders: null, // front or rear delts depend on the movement: see deltsFor
}

// Whole id tokens, not substrings: "machine" contains "chin".
const BOTH_DELTS = new Set(['lateral', 'upright'])
const REAR_DELTS = new Set(['rear', 'face', 'apart', 'row', 'pull', 'pulldown', 'chin', 'deadlift', 'shrug', 'swing'])
const deltsFor = (id) => {
  const tokens = id.split('-')
  if (tokens.some((t) => BOTH_DELTS.has(t))) return ['front-deltoids', 'back-deltoids']
  if (tokens.some((t) => REAR_DELTS.has(t))) return ['back-deltoids']
  return ['front-deltoids']
}

const regions = (id, muscles) => [
  ...new Set(muscles.flatMap((m) => {
    if (!(m in DATASET_REGIONS)) throw new Error(`Unknown dataset muscle "${m}" (${id})`)
    return DATASET_REGIONS[m] ?? deltsFor(id)
  })),
]

const res = await fetch(`https://raw.githubusercontent.com/yuhonas/free-exercise-db/${DATASET_SHA}/dist/exercises.json`)
if (!res.ok) throw new Error(`Dataset download failed: ${res.status}`)
const dataset = new Map((await res.json()).map((e) => [e.id, e]))
const libraryIds = [...fs.readFileSync(LIBRARY, 'utf8').matchAll(/\{ id: '([^']+)'/g)].map((m) => m[1])

const errors = []
const entries = libraryIds.map((id) => {
  if (MANUAL[id]) {
    const [primary, secondary] = MANUAL[id]
    return { id, photo: null, primary, secondary }
  }
  const d = dataset.get(PHOTO[id])
  if (!d) {
    errors.push(`${id}: ${PHOTO[id] ? `dataset id "${PHOTO[id]}" not found` : 'no PHOTO or MANUAL entry'}`)
    return null
  }
  const primary = regions(id, d.primaryMuscles)
  const secondary = regions(id, d.secondaryMuscles).filter((r) => !primary.includes(r))
  return { id, photo: d.id, primary, secondary }
})
const stale = Object.keys({ ...PHOTO, ...MANUAL }).filter((id) => !libraryIds.includes(id))
if (stale.length) errors.push(`Not in library: ${stale.join(', ')}`)
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}

const list = (a) => `[${a.map((r) => `'${r}'`).join(', ')}]`
fs.writeFileSync(
  OUT,
  `// GENERATED by scripts/gen-exercise-media.mjs: edit the script, not this file.
// Photos and muscle data: free-exercise-db (Unlicense) @ ${DATASET_SHA.slice(0, 7)}.
import type { ExerciseMedia } from './exerciseMedia'
import type { LibraryExerciseId } from './exerciseLibrary'

export const DATASET_SHA = '${DATASET_SHA}'

export const EXERCISE_MEDIA: Readonly<Record<LibraryExerciseId, ExerciseMedia>> = {
${entries.map((e) => `  '${e.id}': { photo: ${e.photo ? `'${e.photo}'` : 'null'}, primary: ${list(e.primary)}, secondary: ${list(e.secondary)} },`).join('\n')}
}
`,
)
console.log(`Wrote ${entries.length} entries (${entries.filter((e) => e.photo).length} with photos).`)
