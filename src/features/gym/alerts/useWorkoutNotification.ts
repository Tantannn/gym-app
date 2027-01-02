import { useEffect } from 'react'
import { useLanguage } from '@/core/i18n'
import { useCustomExercises } from '../data/useGymData'
import { resolveExerciseMedia, thumbPath } from '../exercise/exerciseMedia'
import { trackFor } from '../log/trackLogic'
import { getActiveSession, setActiveSession } from '../workout/activeSessionStore'
import { adjustRestBy, getRestTimer, skipRest, startRestAfterTick, useRestTimer } from '../workout/restTimer'
import { stopSetTimer } from '../workout/setTimerLogic'
import { updateSet, upNext } from '../workout/sessionLogic'
import { REST_STEP_SEC, type ActiveSession } from '../types'
import { entryFor, prefsForExercise } from '../weight/weightLogic'
import { useWeightPrefs } from '../weight/weightPrefs'
import { useAlertPrefs } from './alertPrefs'
import { setTargetLabel, workoutNotice, type NoticeActionId, type WorkoutNotice } from './workoutNotice'
import { clearWorkoutNotification, onNoticeAction, showWorkoutNotification } from './workoutNotification'

/** The notification's Complete Set: ticks the set it shows and starts that exercise's rest, like the row's tick. */
const completeShownSet = (uid: string) => {
  const session = getActiveSession(uid)
  const next = session && upNext(session, getRestTimer().focusExerciseId)
  if (!session || !next) return
  const after = updateSet(stopSetTimer(session, next.set.id), next.exercise.id, next.set.id, { isDone: true })
  setActiveSession(uid, after)
  const ex = after.exercises.find((e) => e.id === next.exercise.id)
  if (ex) startRestAfterTick(after, ex, next.set)
}

const runAction = (uid: string, id: NoticeActionId): void => {
  switch (id) {
    case 'completeSet':
      return completeShownSet(uid)
    case 'skipRest':
      return skipRest()
    case 'restLess':
      return adjustRestBy(-REST_STEP_SEC)
    case 'restMore':
      return adjustRestBy(REST_STEP_SEC)
  }
}

/** Keeps the ongoing Android notification in step with the running workout; removes it when the workout ends. */
export const useWorkoutNotification = (uid: string, session: ActiveSession | null): void => {
  const { rest, focusExerciseId } = useRestTimer()
  const prefs = useWeightPrefs()
  const customs = useCustomExercises()
  const { rest: restAlarm } = useAlertPrefs()
  // The notice text is built with t(): re-render (and so rebuild it) when the language changes.
  useLanguage()

  const next = session && upNext(session, focusExerciseId)
  const photo = next && resolveExerciseMedia(next.exercise, customs.data ?? []).photo
  const target =
    next && setTargetLabel(next.set, trackFor(next.exercise.exerciseId), entryFor(next.exercise.exerciseId, prefs), prefsForExercise(prefs, next.exercise.exerciseId))
  const notice: WorkoutNotice | null =
    session && workoutNotice(session.name, next, target, rest, photo ? thumbPath(photo) : null, restAlarm.vibrate)
  // Every keystroke makes a new session object: compare by content so the plugin is called only on real changes.
  const noticeKey = notice && JSON.stringify(notice)

  useEffect(() => {
    if (noticeKey === null) clearWorkoutNotification()
    else showWorkoutNotification(JSON.parse(noticeKey) as WorkoutNotice)
  }, [noticeKey])

  useEffect(() => onNoticeAction((id) => runAction(uid, id)), [uid])
}
