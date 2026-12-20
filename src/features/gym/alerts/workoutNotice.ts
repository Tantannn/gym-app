// Pure: what the ongoing workout notification says. No Capacitor here.
import { formatSetSummary, type Track } from '../log/trackLogic'
import { setPosition, setPositionParts, type Rest, type UpNext } from '../workout/sessionLogic'
import { REST_STEP_SEC, type WorkoutSet } from '../types'
import { displayWeight, type WeightEntry, type WeightPrefs } from '../weight/weightLogic'

/** Buttons on the notification; the native side echoes the id back when one is tapped. */
export type NoticeActionId = 'completeSet' | 'skipRest' | 'restLess' | 'restMore'
export type NoticeAction = { readonly id: NoticeActionId; readonly label: string }

/**
 * Two faces: while resting (countdown, progress bar, rest buttons) and otherwise. The native side
 * switches to the second by itself when the rest runs out, so JS needn't wake up at that moment.
 */
export type WorkoutNotice = {
  readonly title: string
  readonly body: string
  readonly actions: readonly NoticeAction[]
  /** Bundled thumbnail, relative to the web root (see thumbPath). */
  readonly photoPath: string | null
  /** Native side buzzes once when a rest runs out (alert setting "Rest timer vibration"). */
  readonly vibrateAtRestEnd: boolean
  readonly rest: {
    readonly endsAt: number
    readonly totalSec: number
    readonly body: string
    readonly actions: readonly NoticeAction[]
  } | null
}

const COMPLETE_SET: NoticeAction = { id: 'completeSet', label: 'Complete Set' }
const REST_ACTIONS: readonly NoticeAction[] = [
  { id: 'skipRest', label: 'Skip' },
  { id: 'restLess', label: `-${REST_STEP_SEC}s` },
  { id: 'restMore', label: `+${REST_STEP_SEC}s` },
]

/** "45 kg/side × 5 reps", as typed in the row; null when the set is still empty. */
export const setTargetLabel = (set: WorkoutSet, track: Track, entry: WeightEntry, prefs: WeightPrefs): string | null => {
  switch (track) {
    case 'weightReps': {
      const weight =
        set.weightKg === null
          ? null
          : `${displayWeight(set.weightKg, entry, prefs)} ${prefs.unit}${entry === 'perSide' ? '/side' : ''}`
      const reps = set.reps === null ? null : `${set.reps} reps`
      return [weight, reps].filter((p) => p !== null).join(' × ') || null
    }
    case 'reps':
      return set.reps === null ? null : `${set.reps} reps`
    case 'duration':
    case 'distanceDuration':
      return set.durationSec === null && set.distanceM === null ? null : formatSetSummary(set, track, prefs.unit)
  }
}

export const workoutNotice = (
  workoutName: string,
  next: UpNext | null,
  target: string | null,
  rest: Rest | null,
  photoPath: string | null,
  vibrateAtRestEnd: boolean,
): WorkoutNotice => {
  const position = next && setPositionParts(next)
  const restFace = rest && {
    endsAt: rest.endsAt,
    totalSec: rest.totalSec,
    body: position ? `Next: ${position.label} ${position.n} of ${position.of}${target ? ` (${target})` : ''}` : 'All sets done',
    actions: REST_ACTIONS,
  }
  if (!next) {
    return { title: workoutName, body: 'All sets done. Open the app to finish.', actions: [], photoPath: null, vibrateAtRestEnd, rest: restFace }
  }
  return {
    title: next.exercise.name,
    body: `${setPosition(next)}${target ? ` - ${target}` : ''}`,
    actions: [COMPLETE_SET],
    photoPath,
    vibrateAtRestEnd,
    rest: restFace,
  }
}
