import { createRoutine, updateRoutine } from '../../data/gymRepo'
import { dayAfterWorkout, fromWorkoutExercises, newDay, patchDay } from '../../routines/routineLogic'
import type { ActiveSession, Routine } from '../../types'

const listNames = (names: readonly string[]) =>
  names.length <= 2 ? names.join(' and ') : `${names.slice(0, 2).join(', ')} and ${names.length - 2} more`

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
      title: 'Save as routine?',
      question: `Save "${session.name}" as a new routine?`,
      confirmLabel: 'Save Routine',
      apply: () => {
        const day = { ...newDay('Day 1'), exercises: fromWorkoutExercises(session.exercises) }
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
    next.updated.length > 0 && `Set ${listNames(next.updated)} to today's sets, weights and reps.`,
    next.added.length > 0 && `Add ${listNames(next.added)}.`,
    next.removed.length > 0 && `Remove ${listNames(next.removed)}.`,
    next.reordered && 'Keep the new exercise order.',
  ].filter(Boolean)
  return {
    title: `Update ${routine.name} · ${day.name}?`,
    question: parts.join(' '),
    confirmLabel: 'Update Routine',
    apply: () => updateRoutine(uid, routine.id, { days: patchDay(routine.days, day.id, { exercises: next.day.exercises }) }),
  }
}
