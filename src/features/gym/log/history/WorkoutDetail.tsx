import { ArrowLeft, Trophy } from 'lucide-react'
import { useState } from 'react'
import { useUid } from '@/features/auth'
import { useLanguage, useTranslation, type Language } from '@/core/i18n'
import { askConfirm } from '@/ui'
import { deleteWorkout } from '../../data/gymRepo'
import { useWorkouts } from '../../data/useGymData'
import { workoutVolume } from '../progressLogic'
import { prSetIdsIn } from '../prLogic'
import { formatSetSummary, sideNote, trackFor } from '../trackLogic'
import { hasPerSide, prefsForExercise } from '../../weight/weightLogic'
import { formatWorkoutTime } from '../../workout/sessionLogic'
import { setLabels, workingSets, type Workout } from '../../types'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { SupersetBadge } from '../../exercise-card/superset/SupersetBadge'
import { supersetLetter } from '../../exercise-card/superset/supersetLogic'
import { ExerciseInfoButton } from '../../exercise/media/ExerciseInfoButton'
import { formatMetric } from '../chart/formatMetric'
import { FullScreenLayer } from '../../shell/FullScreenLayer'
import { MuscleSplit } from '../../exercise/media/MuscleSplit'
import { WorkoutEditor } from './WorkoutEditor'
import { ExerciseNoteCard } from '../../note/ExerciseNoteCard'
import { NoteCard } from '../../note/NoteCard'
import { SET_KIND_TEXT } from '../../exercise-card/styles'

const formatDate = (iso: string, lang: Language) =>
  new Date(iso).toLocaleString(lang, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })

type Props = { readonly workoutId: string; readonly onClose: () => void }

/** Mount to open: one past workout, with Edit and Delete. Reads live data, so a save shows at once. */
export const WorkoutDetail = ({ workoutId, onClose }: Props) => {
  const { t } = useTranslation()
  const workouts = useWorkouts()

  const [editing, setEditing] = useState(false)

  const workout = workouts.data?.find((w) => w.id === workoutId)

  return (
    <FullScreenLayer label={workout?.name ?? t('history.workoutFallback')} onEscape={editing ? undefined : onClose}>
      {!workout && (
        <div className="p-4">
          <button type="button" onClick={onClose} className="h-11 rounded-lg bg-surface-2 px-4">
            {t('history.back')}
          </button>
          <p className="mt-4 text-muted">{workouts.isPending ? t('common.loading') : t('history.detail.gone')}</p>
        </div>
      )}
      {workout && editing && (
        <WorkoutEditor workout={workout} history={workouts.data ?? []} onDone={() => setEditing(false)} />
      )}
      {workout && !editing && (
        <WorkoutView workout={workout} history={workouts.data ?? []} onClose={onClose} onEdit={() => setEditing(true)} />
      )}
    </FullScreenLayer>
  )
}

type ViewProps = {
  readonly workout: Workout
  readonly history: readonly Workout[]
  readonly onClose: () => void
  readonly onEdit: () => void
}

const WorkoutView = ({ workout: w, history, onClose, onEdit }: ViewProps) => {
  const { t } = useTranslation()
  const lang = useLanguage()
  const uid = useUid()
  const prefs = useWeightPrefs()

  const { unit } = prefs
  const prIds = prSetIdsIn(history, w)
  const setCount = w.exercises.reduce((n, e) => n + workingSets(e.sets).length, 0)

  const remove = async () => {
    const ok = await askConfirm({
      title: t('history.deleteConfirm.title', { name: w.name }),
      message: t('history.deleteConfirm.message'),
      confirmLabel: t('history.deleteWorkout'),
      tone: 'danger',
    })
    if (!ok) return
    deleteWorkout(uid, w.id)
    onClose()
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center gap-1 bg-bg px-2 py-2">
        <button type="button" onClick={onClose} aria-label={t('history.back')} className="flex size-11 items-center justify-center rounded-full hover:bg-surface-2">
          <ArrowLeft className="size-6" aria-hidden />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-lg font-semibold">{w.name}</h2>
        <button type="button" onClick={onEdit} className="h-10 rounded-lg px-4 font-semibold text-accent hover:bg-surface-2">
          {t('common.edit')}
        </button>
      </header>

      <div className="space-y-5 p-4">
        <div>
          <p className="text-muted">{formatDate(w.startedAt, lang)}</p>
          <dl className="mt-3 flex gap-10">
            <Stat label={t('history.time')} value={formatWorkoutTime(w.durationSec)} />
            <Stat label={t('workout.volume')} value={formatMetric('weight', Math.round(workoutVolume(w)), unit)} />
            <Stat label={t('common.sets')} value={String(setCount)} />
          </dl>
          {w.note?.trim() && (
            <div className="mt-3">
              <NoteCard note={w.note.trim()} tone="workout" />
            </div>
          )}
        </div>

        <ul className="space-y-5 border-t border-line pt-5">
          {w.exercises.map((e, exIndex) => {
            const track = trackFor(e.exerciseId)
            const exPrefs = prefsForExercise(prefs, e.exerciseId)
            return (
              <li key={e.id} className="space-y-2">
                <SupersetBadge letter={supersetLetter(w.exercises, exIndex)} />
                <h3 className="flex min-w-0">
                  <ExerciseInfoButton exercise={e} withName />
                </h3>
                <ExerciseNoteCard exerciseId={e.exerciseId} />
                <ol className="space-y-1">
                  {e.sets.map((s, i) => (
                    <li key={s.id} className="flex items-center gap-3 rounded-lg px-1 py-1 tabular-nums odd:bg-surface">
                      <span className={`flex size-8 items-center justify-center font-semibold ${SET_KIND_TEXT[s.kind]}`}>
                        {prIds.has(s.id) ? <Trophy className="size-5 fill-current text-gold" aria-label={t('history.detail.personalRecord')} /> : setLabels(e.sets)[i]}
                      </span>
                      <span>
                        {formatSetSummary(s, track, unit)}
                        <span className="text-muted">{sideNote(s.weightKg, hasPerSide(e.exerciseId), exPrefs)}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </li>
            )
          })}
        </ul>

        <section aria-labelledby="muscle-split-heading" className="space-y-4 border-t border-line pt-5">
          <h3 id="muscle-split-heading" className="text-lg font-semibold">
            {t('history.detail.muscleSplit')}
          </h3>
          <MuscleSplit exercises={w.exercises} />
        </section>

        <button type="button" onClick={() => void remove()} className="h-12 w-full rounded-xl bg-surface-2 font-semibold text-danger">
          {t('history.deleteWorkout')}
        </button>
      </div>
    </>
  )
}

const Stat = ({ label, value }: { readonly label: string; readonly value: string }) => (
  <div>
    <dt className="text-sm text-muted">{label}</dt>
    <dd className="text-lg tabular-nums">{value}</dd>
  </div>
)
