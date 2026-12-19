import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useUid } from '@/features/auth'
import { useBackHandler } from '@/core/backButton'
import { askConfirm, dismissUndo, showUndo } from '@/ui'
import { deleteWorkout, saveWorkout } from '../../data/gymRepo'
import { prSetFor } from '../prLogic'
import { moveItem } from '../../routines/routineLogic'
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
import { SortableList } from '../../exercise-card/SortableList'
import { ExercisePicker } from '../../exercise/picker/ExercisePicker'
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
      title: 'Nothing left to save',
      message: 'Every set is empty. Delete this workout from history?',
      confirmLabel: 'Delete Workout',
      tone: 'danger',
    })
    if (!ok) return
    deleteWorkout(uid, workout.id)
    onDone()
  }

  const cancel = async () => {
    if (draft !== workout && !(await askConfirm({ title: 'Discard changes?', confirmLabel: 'Discard Changes', tone: 'danger' })))
      return
    onDone()
  }

  useBackHandler(() => void cancel())

  // An undo can't reach this draft once the editor is gone.
  useEffect(() => () => dismissUndo(), [])

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-bg px-2 py-2">
        <button type="button" onClick={() => void cancel()} className="h-10 rounded-lg px-3 text-muted hover:bg-surface-2">
          Cancel
        </button>
        <h2 className="min-w-0 flex-1 truncate text-center text-lg font-semibold">Edit Workout</h2>
        <button type="button" onClick={() => void save()} className="h-10 rounded-lg bg-accent px-4 font-semibold text-white">
          Save
        </button>
      </header>

      <div className="flex-1 space-y-3 p-4">
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          aria-label="Workout name"
          className="h-12 w-full rounded-xl bg-surface px-4 text-lg font-semibold outline-none focus:ring-2 focus:ring-accent"
        />
        <DurationField durationSec={draft.durationSec} onChange={(sec) => setDraft((d) => withDuration(d, sec))} />
        <NoteField tone="workout" initial={workout.note ?? ''} onChange={(note) => setDraft((d) => ({ ...d, note }))} />
        <SortableList
          items={draft.exercises}
          label="Workout exercises"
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
              }}
              onSetChange={(setId, patch) => setDraft(updateSet(draft, ex.id, setId, patch))}
              onRestChange={(sec) => setDraft(setRestSec(draft, ex.id, sec))}
              onAddSet={() => setDraft(addSet(draft, ex.id))}
              onRemoveSet={(setId) => {
                const index = ex.sets.findIndex((s) => s.id === setId)
                const removed = ex.sets[index]
                setDraft(removeSet(draft, ex.id, setId))
                if (removed) showUndo(`Set ${index + 1} deleted`, () => setDraft((d) => insertSet(d, ex.id, index, removed)))
              }}
            />
          )}
        />
        <button
          type="button"
          onClick={() => setPicking({ kind: 'add' })}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-accent font-semibold text-white"
        >
          <Plus className="size-5" aria-hidden /> Add Exercise
        </button>
        <p className="text-center text-sm text-muted">Empty sets are removed when you save.</p>
      </div>

      {picking?.kind === 'add' && (
        <ExercisePicker
          mode="add"
          onClose={() => setPicking(null)}
          onAdd={(picks) => {
            setDraft(addExercises(draft, picks))
            setPicking(null)
          }}
        />
      )}
      {picking?.kind === 'replace' && (
        <ExercisePicker
          mode="replace"
          replacing={picking.exercise.name}
          onClose={() => setPicking(null)}
          onReplace={(pick) => {
            setDraft(replaceSessionExercise(draft, picking.exercise.id, pick))
            setPicking(null)
          }}
        />
      )}
    </div>
  )
}
