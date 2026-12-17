import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { workoutVolume } from '../../../progress/progressLogic'
import { formatFeedSet } from '../../../progress/trackLogic'
import { formatWorkoutTime } from '../../../session/sessionLogic'
import { workingSets, type Workout, type WorkoutExercise } from '../../../types'
import { useWeightPrefs } from '../../../weight/weightPrefs'
import { ExerciseDetail } from '../../exercise/exercise-detail/ExerciseDetail'
import { ExerciseThumb } from '../../exercise/media/ExerciseThumb'
import { useExerciseMedia } from '../../exercise/media/useExerciseMedia'
import { formatMetric } from '../progress/formatMetric'
import type { WeightView } from './weightView'
import { WorkoutDetail } from './WorkoutDetail'

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })

type LineProps = { readonly exercise: WorkoutExercise; readonly view: WeightView }

const ExerciseLine = ({ exercise, view }: LineProps) => {
  const prefs = useWeightPrefs()
  const media = useExerciseMedia(exercise)
  const [open, setOpen] = useState(false)
  const working = workingSets(exercise.sets)
  const count = working.length
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-4 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span className="size-12 shrink-0 overflow-hidden rounded-full bg-white">
          <ExerciseThumb name={exercise.name} media={media} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate">
            {count} set{count === 1 ? '' : 's'} {exercise.name}
          </span>
          <span className="block truncate text-sm text-muted">
            {working.map((s) => formatFeedSet(s, exercise.exerciseId, view, prefs)).join(', ')}
          </span>
        </span>
      </button>
      {open && <ExerciseDetail exercise={exercise} onClose={() => setOpen(false)} />}
    </li>
  )
}

type Props = {
  readonly workout: Workout
  /** Barbell/dumbbell sets as totals or per side. */
  readonly view: WeightView
  readonly onDelete: () => void
}

const Stat = ({ label, value }: { readonly label: string; readonly value: string }) => (
  <span className="block">
    <span className="block text-sm text-muted">{label}</span>
    <span className="block text-lg tabular-nums">{value}</span>
  </span>
)

/** Feed entry: tap the top part to open the workout (view/edit); exercise lines open the exercise page. */
export const WorkoutCard = ({ workout: w, view, onDelete }: Props) => {
  const { unit } = useWeightPrefs()
  const [open, setOpen] = useState(false)
  return (
    <article aria-label={w.name} className="py-4">
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-w-0 flex-1 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="block text-sm text-muted">{formatDate(w.startedAt)}</span>
          <span className="block truncate text-xl font-semibold">{w.name}</span>
          <span className="mt-2 flex gap-10">
            <Stat label="Time" value={formatWorkoutTime(w.durationSec)} />
            <Stat label="Volume" value={formatMetric('weight', Math.round(workoutVolume(w)), unit)} />
          </span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete workout ${w.name}`}
          className="-mr-2 flex size-11 items-center justify-center rounded-full text-muted hover:text-danger"
        >
          <Trash2 className="size-5" aria-hidden />
        </button>
      </div>
      {open && <WorkoutDetail workoutId={w.id} onClose={() => setOpen(false)} />}
      <ul className="mt-3 space-y-3 border-t border-line pt-3">
        {w.exercises.map((e) => (
          <ExerciseLine key={e.id} exercise={e} view={view} />
        ))}
      </ul>
    </article>
  )
}
