import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useUid } from '@/features/auth'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { askConfirm, Button, dismissUndo, showUndo } from '@/ui'
import { deleteWorkout, saveWorkout } from '../../data/gymRepo'
import { prSetFor } from '../prLogic'
import { moveItem, type ExercisePick } from '../../routines/routineLogic'
import {
  addExercises,
  addSet,
  cleanEditedWorkout,
  lastPerformance,
  removeExercise,
  insertSet,
  removeSet,
  reorderSessionExercises,
  replaceSessionExercise,
  setRestSec,
  updateSet,
  withDuration,
} from '../../workout/sessionLogic'
import type { Workout, WorkoutExercise } from '../../types'
import { supersetActions } from '../../exercise-card/superset/supersetLogic'
import { SortableList } from '../../exercise-card/SortableList'
import { ExercisePicker } from '../../exercise/picker/ExercisePicker'
import { confirmDuplicatePicks, confirmDuplicateReplace } from '../../exercise/picker/confirmDuplicatePicks'
import { ExerciseCard } from '../../workout/session/ExerciseCard'
import { DurationField } from './DurationField'
import { NoteField } from '../../note/NoteField'

type Picking = { readonly kind: 'add' } | { readonly kind: 'replace'; readonly exercise: WorkoutExercise }

type Props = {
  readonly workout: Workout
  /** All finished workouts, newest first (for PREVIOUS and PR marks). */
  readonly history: readonly Workout[]
  readonly onDone: () => void
}

/** Same set table as a live workout, on a local draft; nothing is written until Save. */
export const WorkoutEditor = ({ workout, history, onDone }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()

  const [draft, setDraft] = useState(workout)
  const [picking, setPicking] = useState<Picking | null>(null)

  // PREVIOUS and records compare against what came before this workout, not after it.
  const earlier = history.filter((w) => w.startedAt < workout.startedAt)

  const save = async () => {
    const cleaned = cleanEditedWorkout(draft)
    if (cleaned.exercises.length > 0) {
      saveWorkout(uid, cleaned)
      onDone()
      return
    }
    const ok = await askConfirm({
      title: t('history.editor.nothingLeftTitle'),
      message: t('history.editor.nothingLeftMessage'),
      confirmLabel: t('history.deleteWorkout'),
      tone: 'danger',
    })
    if (!ok) return
    deleteWorkout(uid, workout.id)
    onDone()
  }

  const addPicked = async (picks: readonly ExercisePick[]) => {
    setPicking(null)
    const toAdd = await confirmDuplicatePicks(picks, draft.exercises)
    if (toAdd.length > 0) setDraft((d) => addExercises(d, toAdd))
  }

  const replacePicked = async (replacing: WorkoutExercise, pick: ExercisePick) => {
    setPicking(null)
    if (await confirmDuplicateReplace(pick, replacing, draft.exercises)) setDraft((d) => replaceSessionExercise(d, replacing.id, pick))
  }

  const cancel = async () => {
    const confirm = { title: t('history.editor.discardTitle'), confirmLabel: t('history.editor.discardConfirm'), tone: 'danger' } as const
    if (draft !== workout && !(await askConfirm(confirm))) return
    onDone()
  }

  useBackHandler(() => void cancel())

  // An undo can't reach this draft once the editor is gone.
  useEffect(() => () => dismissUndo(), [])

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-bg px-2 py-2">
        <Button size="sm" variant="quiet" onClick={() => void cancel()}>
          {t('common.cancel')}
        </Button>
        <h2 className="min-w-0 flex-1 truncate text-center text-lg font-semibold">{t('history.editor.title')}</h2>
        <Button size="sm" variant="primary" onClick={() => void save()}>
          {t('common.save')}
        </Button>
      </header>

      <div className="flex-1 space-y-3 p-4">
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          aria-label={t('workout.name')}
          className="h-12 w-full rounded-xl bg-surface px-4 text-lg font-semibold outline-none focus:ring-2 focus:ring-accent"
        />
        <DurationField durationSec={draft.durationSec} onChange={(sec) => setDraft((d) => withDuration(d, sec))} />
        <NoteField tone="workout" initial={workout.note ?? ''} onChange={(note) => setDraft((d) => ({ ...d, note }))} />
        <SortableList
          items={draft.exercises}
          label={t('workout.exercisesList')}
          onReorder={(activeId, overId) => setDraft(reorderSessionExercises(draft, activeId, overId))}
          renderItem={(ex, i, handle) => (
            <ExerciseCard
              mode="history"
              exercise={ex}
              lastSets={lastPerformance(earlier, ex)}
              prSetId={prSetFor(earlier, ex)?.setId ?? null}
              handle={handle}
              actions={{
                isFirst: i === 0,
                isLast: i === draft.exercises.length - 1,
                onReplace: () => setPicking({ kind: 'replace', exercise: ex }),
                onMove: (delta) => setDraft({ ...draft, exercises: moveItem(draft.exercises, i, delta) }),
                onRemove: () => setDraft(removeExercise(draft, ex.id)),
                superset: supersetActions(draft.exercises, i, (exercises) => setDraft({ ...draft, exercises })),
              }}
              onSetChange={(setId, patch) => setDraft(updateSet(draft, ex.id, setId, patch))}
              onRestChange={(sec) => setDraft(setRestSec(draft, ex.id, sec))}
              onAddSet={() => setDraft(addSet(draft, ex.id))}
              onRemoveSet={(setId) => {
                const index = ex.sets.findIndex((s) => s.id === setId)
                const removed = ex.sets[index]
                setDraft(removeSet(draft, ex.id, setId))
                if (removed) showUndo(t('workout.setDeleted', { n: index + 1 }), () => setDraft((d) => insertSet(d, ex.id, index, removed)))
              }}
            />
          )}
        />
        <Button
          size="lg"
          variant="primary"
          onClick={() => setPicking({ kind: 'add' })}
          className="w-full"
        >
          <Plus className="size-5" aria-hidden /> {t('workout.addExercise')}
        </Button>
        <p className="text-center text-sm text-muted">{t('history.editor.emptyHint')}</p>
      </div>

      {picking?.kind === 'add' && (
        <ExercisePicker
          mode="add"
          onClose={() => setPicking(null)}
          onAdd={(picks) => void addPicked(picks)}
        />
      )}
      {picking?.kind === 'replace' && (
        <ExercisePicker
          mode="replace"
          replacing={picking.exercise.name}
          onClose={() => setPicking(null)}
          onReplace={(pick) => void replacePicked(picking.exercise, pick)}
        />
      )}
    </div>
  )
}
