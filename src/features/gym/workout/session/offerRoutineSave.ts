import { t } from '@/core/i18n'
import { createRoutine, updateRoutine } from '../../data/gymRepo'
import { dayAfterWorkout, fromWorkoutExercises, newDay, patchDay } from '../../routines/routineLogic'
import type { ActiveSession, Routine } from '../../types'

const listNames = ([a = '', b, ...rest]: readonly string[]) => {
  if (b === undefined) return a
  if (rest.length === 0) return t('workout.list.two', { a, b })
  return t('workout.list.more', { names: `${a}, ${b}`, n: rest.length })
}

export type RoutineSaveOffer = {
  readonly title: string
  readonly question: string
  readonly confirmLabel: string
  readonly apply: () => void
}

/**
 * What Finish should offer, if anything. Routine workout: ticked sets become the day's targets and
 * exercises the day didn't have are appended. Empty workout: save it as a new routine.
 */
export const routineSaveOffer = (
  uid: string,
  session: ActiveSession,
  routines: readonly Routine[],
): RoutineSaveOffer | null => {
  if (session.exercises.length === 0) return null

  if (session.routineId === null) {
    return {
      title: t('workout.saveRoutine.title'),
      question: t('workout.saveRoutine.question', { name: session.name }),
      confirmLabel: t('workout.saveRoutine.confirm'),
      apply: () => {
        const day = { ...newDay(t('workout.saveRoutine.firstDay')), exercises: fromWorkoutExercises(session.exercises) }
        createRoutine(uid, session.name, [day])
      },
    }
  }

  // Routine or day deleted mid-workout: nothing to update.
  const routine = routines.find((r) => r.id === session.routineId)
  const day = routine?.days.find((d) => d.id === session.dayId)
  if (!routine || !day) return null

  const next = dayAfterWorkout(day, session.exercises)
  if (!next) return null
  const parts = [
    next.updated.length > 0 && t('workout.updateRoutine.updated', { names: listNames(next.updated) }),
    next.added.length > 0 && t('workout.updateRoutine.added', { names: listNames(next.added) }),
    next.removed.length > 0 && t('workout.updateRoutine.removed', { names: listNames(next.removed) }),
    next.reordered && t('workout.updateRoutine.reordered'),
  ].filter(Boolean)
  return {
    title: t('workout.updateRoutine.title', { routine: routine.name, day: day.name }),
    question: parts.join(' '),
    confirmLabel: t('workout.updateRoutine.confirm'),
    apply: () => updateRoutine(uid, routine.id, { days: patchDay(routine.days, day.id, { exercises: next.day.exercises }) }),
  }
}
