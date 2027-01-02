import { t } from '@/core/i18n'
import { newId as defaultId } from '@/core/newId'
import { EXERCISE_LIBRARY, type LibraryExerciseId } from '../../exercise/exerciseLibrary'
import { formatDuration } from '../../log/trackLogic'
import type { RoutineDay, RoutineExercise } from '../../types'
import type { Program, ProgramExercise } from './programs'

export const exerciseName = (id: LibraryExerciseId): string => EXERCISE_LIBRARY.find((e) => e.id === id)?.name ?? id

/** "3 × 8", or "3 × 0:45" for a timed exercise. */
export const formatTarget = ({ sets, target }: ProgramExercise): string =>
  `${sets} × ${'reps' in target ? target.reps : formatDuration(target.durationSec)}`

const toRoutineExercise = ({ exerciseId, sets, target, restSec }: ProgramExercise, newId: () => string): RoutineExercise => ({
  id: newId(),
  exerciseId,
  name: exerciseName(exerciseId),
  restSec,
  sets: Array.from({ length: sets }, () => ({
    kg: null,
    reps: null,
    durationSec: null,
    distanceM: null,
    kind: 'normal' as const,
    ...target,
  })),
})

/** The program as routine days with fresh ids. Day names are stored data: translated once, here. */
export const programDays = (program: Program, newId = defaultId): RoutineDay[] =>
  program.days.map((day) => ({
    id: newId(),
    name: t(day.name),
    exercises: day.exercises.map((e) => toRoutineExercise(e, newId)),
  }))
