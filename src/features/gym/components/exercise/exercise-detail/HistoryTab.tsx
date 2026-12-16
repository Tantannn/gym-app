import { ChevronRight, Trophy } from 'lucide-react'
import { useState } from 'react'
import { recordSetId } from '../../../progress/prLogic'
import { exerciseHistory } from '../../../progress/recordsLogic'
import { formatSetSummary, sideNote, trackFor } from '../../../progress/trackLogic'
import { entryFor, prefsForExercise } from '../../../weight/weightLogic'
import { setLabels, type ExerciseRef, type Workout } from '../../../types'
import { useWeightPrefs } from '../../../weight/weightPrefs'
import { WorkoutDetail } from '../../log/history/WorkoutDetail'
import { SET_KIND_TEXT } from '../../exercise-card/styles'

type Props = { readonly exercise: ExerciseRef; readonly workouts: readonly Workout[] }

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })

/** Every workout with this exercise, newest first; the all-time best set gets a trophy. Tap one to view/edit it. */
export const HistoryTab = ({ exercise, workouts }: Props) => {
  const prefs = useWeightPrefs()
  const { unit } = prefs
  const [openId, setOpenId] = useState<string | null>(null)
  const track = trackFor(exercise.exerciseId)
  const entry = entryFor(exercise.exerciseId, prefs)
  const exPrefs = prefsForExercise(prefs, exercise.exerciseId)
  const sessions = exerciseHistory(workouts, exercise)
  const bestSetId = recordSetId(workouts, exercise)

  if (sessions.length === 0) return <p className="py-6 text-center text-muted">No workouts with this exercise yet.</p>

  return (
    <>
      <ul className="space-y-3">
        {sessions.map((s) => (
          <li key={s.workoutId} className="rounded-2xl bg-surface p-4">
            <button
              type="button"
              onClick={() => setOpenId(s.workoutId)}
              className="flex w-full items-center gap-2 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{s.workoutName}</span>
                <span className="block text-sm text-muted">{formatDate(s.startedAt)}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
            </button>
            <ol className="mt-3 space-y-1.5">
              {s.sets.map((set, i) => (
                <li key={set.id} className="flex items-center gap-3 tabular-nums">
                  <span className={`flex size-7 items-center justify-center rounded-md bg-surface-2 text-sm font-semibold ${SET_KIND_TEXT[set.kind]}`}>
                    {set.id === bestSetId ? (
                      <Trophy className="size-4 fill-current text-gold" aria-label="Personal record" />
                    ) : (
                      setLabels(s.sets)[i]
                    )}
                  </span>
                  <span>
                    {formatSetSummary(set, track, unit)}
                    <span className="text-muted">{sideNote(set.weightKg, entry, exPrefs)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
      {openId && <WorkoutDetail workoutId={openId} onClose={() => setOpenId(null)} />}
    </>
  )
}
