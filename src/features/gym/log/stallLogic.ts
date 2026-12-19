import { matchesExercise } from '../exercise/exerciseLogic'
import { workingSets, type ExerciseRef, type Workout, type WorkoutSet } from '../types'
import { setScore } from './prLogic'
import { trackFor, type Track } from './trackLogic'

/** Sessions in a row without a new best before the app calls it a stall. */
export const STALL_SESSIONS = 3

/** Total work of a session: kg × reps for weighted sets, else the sum of the tracked value. */
const sessionTotal = (sets: readonly WorkoutSet[], track: Track): number =>
  sets.reduce((sum, s) => sum + (track === 'weightReps' ? (s.weightKg ?? 0) * (s.reps ?? 0) : setScore(s, track)), 0)

/**
 * Sessions since this exercise last set a new best: a heavier top set (est. 1RM, or reps / time / distance)
 * OR more total work. Total work catches accessory progress (an extra rep on each set) that the top set misses.
 * A fact, not advice: what to do about a stall depends on the training goal. Ties don't count as progress.
 */
export const sessionsSinceBest = (workouts: readonly Workout[], ref: ExerciseRef): number => {
  const track = trackFor(ref.exerciseId)
  const oldestFirst = [...workouts].sort((a, b) => a.startedAt.localeCompare(b.startedAt))
  let bestTop = 0
  let bestTotal = 0
  let since = 0
  for (const w of oldestFirst) {
    const e = w.exercises.find((x) => matchesExercise(x, ref))
    if (!e) continue
    const done = workingSets(e.sets).filter((s) => s.isDone)
    const top = Math.max(0, ...done.map((s) => setScore(s, track)))
    if (top === 0) continue
    const total = sessionTotal(done, track)
    const improved = top > bestTop || total > bestTotal
    bestTop = Math.max(bestTop, top)
    bestTotal = Math.max(bestTotal, total)
    since = improved ? 0 : since + 1
  }
  return since
}
