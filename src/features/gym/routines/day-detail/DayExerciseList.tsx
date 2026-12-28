import { Timer } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { setCells, trackFor, trackHeaders } from '../../log/trackLogic'
import { setLabels, type RoutineExercise } from '../../types'
import { entryFor, prefsForExercise } from '../../weight/weightLogic'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { ExerciseInfoButton } from '../../exercise/media/ExerciseInfoButton'
import { ExerciseNoteCard } from '../../note/ExerciseNoteCard'
import { SupersetBadge } from '../../exercise-card/superset/SupersetBadge'
import { supersetLetter } from '../../exercise-card/superset/supersetLogic'
import { SET_KIND_TEXT } from '../../exercise-card/styles'

// Fixed layout: a narrow Set column, the two value columns share the rest equally. Same in every card,
// so tables line up whatever their headers say ("KG/SIDE" vs "KG").
const COLS = ['w-14', '', ''] as const
// Stripe on the cells (a row background leaves a seam between cells on Android), rounded at both ends.
const ROW = 'h-11 even:[&>*]:bg-surface-2 [&>*:first-child]:rounded-l-lg [&>*:last-child]:rounded-r-lg'

/** "5 min", "1 min 30 s", "45 s"; null when the timer is off. */
const restLabel = (sec: number): string | null => {
  if (sec === 0) return null
  const m = Math.floor(sec / 60)
  const s = sec % 60
  if (m === 0) return `${s} s`
  return s === 0 ? `${m} min` : `${m} min ${s} s`
}

const ExerciseTargets = ({ exercise, superset }: { readonly exercise: RoutineExercise; readonly superset: string | null }) => {
  const { t } = useTranslation()
  const prefs = useWeightPrefs()

  const track = trackFor(exercise.exerciseId)
  const entry = entryFor(exercise.exerciseId, prefs)
  const [colA, colB] = trackHeaders(track, entry, prefs.unit)
  const labels = setLabels(exercise.sets)
  return (
    <li className="space-y-3 rounded-2xl bg-surface p-4">
      <SupersetBadge letter={superset} />
      <ExerciseInfoButton exercise={exercise} withName />
      <ExerciseNoteCard exerciseId={exercise.exerciseId} />
      <p className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-sm text-muted">
        <Timer className="size-4" aria-hidden /> {t('routines.detail.rest', { time: restLabel(exercise.restSec) ?? t('routines.detail.restOff') })}
      </p>
      <table className="w-full table-fixed text-center tabular-nums">
        <caption className="sr-only">{t('routines.detail.targetSets', { name: exercise.name })}</caption>
        <colgroup>
          {COLS.map((w, i) => (
            <col key={i} className={w} />
          ))}
        </colgroup>
        <thead className="text-xs tracking-wide text-muted uppercase">
          <tr>
            <th scope="col" className="pb-1 font-medium">
              {t('common.set')}
            </th>
            <th scope="col" className="pb-1 font-medium">
              {colA}
            </th>
            <th scope="col" className="pb-1 font-medium">
              {colB}
            </th>
          </tr>
        </thead>
        <tbody className="text-lg font-semibold">
          {exercise.sets.map((s, i) => {
            const [a, b] = setCells({ weightKg: s.kg, reps: s.reps, durationSec: s.durationSec, distanceM: s.distanceM }, track, entry, prefsForExercise(prefs, exercise.exerciseId))
            return (
              // Routine sets have no ids: keyed by position, like the editor.
              <tr key={i} className={ROW}>
                <th scope="row" className={`font-medium ${SET_KIND_TEXT[s.kind] || 'text-muted'}`}>
                  {labels[i]}
                </th>
                <td>{a}</td>
                <td>{b}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </li>
  )
}

/** Read-only targets of each exercise in the day; editing happens in DayEditor. */
export const DayExerciseList = ({ exercises }: { readonly exercises: readonly RoutineExercise[] }) => {
  const { t } = useTranslation()

  if (exercises.length === 0) return <p className="rounded-2xl bg-surface p-6 text-center text-muted">{t('routines.detail.empty')}</p>
  return (
    <ul className="space-y-3">
      {exercises.map((e, i) => (
        <ExerciseTargets key={e.id} exercise={e} superset={supersetLetter(exercises, i)} />
      ))}
    </ul>
  )
}
