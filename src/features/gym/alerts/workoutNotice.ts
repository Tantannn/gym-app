// Pure: what the ongoing workout notification says. No Capacitor here.
import { formatNumber, t } from '@/core/i18n'
import { formatSetSummary, type Track } from '../log/trackLogic'
import { setPositionParts, type Rest, type UpNext } from '../workout/sessionLogic'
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

// Built per call so the labels follow the current language.
const completeSet = (): NoticeAction => ({ id: 'completeSet', label: t('settings.notice.completeSet') })
const restActions = (): readonly NoticeAction[] => [
  { id: 'skipRest', label: t('common.skip') },
  { id: 'restLess', label: `-${REST_STEP_SEC}s` },
  { id: 'restMore', label: `+${REST_STEP_SEC}s` },
]

/** "Set" or "Warm-up" in the current language. */
const positionLabel = (next: UpNext) => {
  const { label, n, of } = setPositionParts(next)
  return { label: label === 'Warm-up' ? t('common.warmup') : t('common.set'), n, of }
}

const weightLabel = (weightKg: number | null, entry: WeightEntry, prefs: WeightPrefs): string | null => {
  if (weightKg === null) return null
  const weight = formatNumber(displayWeight(weightKg, entry, prefs))
  return entry === 'perSide' ? t('settings.notice.weightPerSide', { weight, unit: prefs.unit }) : `${weight} ${prefs.unit}`
}

/** "45 kg/side × 5 reps", as typed in the row; null when the set is still empty. */
export const setTargetLabel = (set: WorkoutSet, track: Track, entry: WeightEntry, prefs: WeightPrefs): string | null => {
  switch (track) {
    case 'weightReps': {
      const weight = weightLabel(set.weightKg, entry, prefs)
      const reps = set.reps === null ? null : t('settings.notice.reps', { count: set.reps })
      return [weight, reps].filter((p) => p !== null).join(' × ') || null
    }
    case 'reps':
      return set.reps === null ? null : t('settings.notice.reps', { count: set.reps })
    case 'duration':
    case 'distanceDuration':
      return set.durationSec === null && set.distanceM === null ? null : formatSetSummary(set, track, prefs.unit)
  }
}

const restBody = (position: ReturnType<typeof positionLabel> | null, target: string | null): string => {
  if (!position) return t('settings.notice.allSetsDone')
  return target ? t('settings.notice.restNextTarget', { ...position, target }) : t('settings.notice.restNext', position)
}

export const workoutNotice = (
  workoutName: string,
  next: UpNext | null,
  target: string | null,
  rest: Rest | null,
  photoPath: string | null,
  vibrateAtRestEnd: boolean,
): WorkoutNotice => {
  const position = next && positionLabel(next)
  const restFace = rest && {
    endsAt: rest.endsAt,
    totalSec: rest.totalSec,
    body: restBody(position, target),
    actions: restActions(),
  }
  if (!next) {
    return { title: workoutName, body: t('settings.notice.allDoneOpen'), actions: [], photoPath: null, vibrateAtRestEnd, rest: restFace }
  }
  const at = positionLabel(next)
  return {
    title: next.exercise.name,
    body: target ? t('settings.notice.positionTarget', { ...at, target }) : t('settings.notice.position', at),
    actions: [completeSet()],
    photoPath,
    vibrateAtRestEnd,
    rest: restFace,
  }
}
