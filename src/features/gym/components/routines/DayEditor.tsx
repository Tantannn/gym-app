import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useUid } from '@/features/auth'
import { useBackHandler } from '@/core/backButton'
import { askConfirm } from '@/ui'
import { updateRoutine } from '../../data/gymRepo'
import { moveItem, newRoutineExercise, patchDay, reorderById, replaceRoutineExercise } from '../../routines/routineLogic'
import type { Routine, RoutineDay, RoutineExercise } from '../../types'
import { SortableList } from '../exercise-card/SortableList'
import { ExercisePicker } from '../picker/ExercisePicker'
import { DayExerciseCard } from './DayExerciseCard'

type Props = {
  readonly routine: Routine
  /** The day as stored, or a fresh one (`isNew`) that only exists here until Save. */
  readonly day: RoutineDay
  readonly isNew: boolean
  readonly onClose: () => void
}

type Picking = { readonly kind: 'add' } | { readonly kind: 'replace'; readonly exercise: RoutineExercise }

const HEADER_BTN = 'h-11 rounded-lg px-3 font-medium focus-visible:outline-2 focus-visible:outline-accent'

/**
 * Hevy-style: every change edits a local draft; Save writes it in one go, Cancel asks before throwing it away.
 * Parent renders with key={day.id} so the draft resets per day.
 */
export const DayEditor = ({ routine, day, isNew, onClose }: Props) => {
  const uid = useUid()
  const [draft, setDraft] = useState<RoutineDay>(day)
  const [picking, setPicking] = useState<Picking | null>(null)

  const exercises = draft.exercises
  const dirty = draft !== day
  const name = draft.name.trim()

  const setExercises = (next: RoutineExercise[]) => setDraft((d) => ({ ...d, exercises: next }))

  const save = () => {
    if (!name) return
    const saved = { ...draft, name }
    // Patch the latest stored days, so a reorder elsewhere since opening isn't overwritten.
    const days = isNew ? [...routine.days, saved] : patchDay(routine.days, day.id, { name, exercises })
    updateRoutine(uid, routine.id, { days })
    onClose()
  }

  const cancel = async () => {
    if (
      !dirty ||
      (await askConfirm({
        title: isNew ? 'Discard new day?' : 'Discard changes?',
        message: isNew ? "It won't be added to the routine." : 'Your edits to this day are not saved.',
        confirmLabel: 'Discard',
        cancelLabel: 'Keep Editing',
        tone: 'danger',
      }))
    )
      onClose()
  }

  useBackHandler(() => void cancel())

  return (
    <div className="space-y-3 pb-4">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-2 border-b border-line bg-bg px-2 py-2">
        <button type="button" onClick={() => void cancel()} className={`${HEADER_BTN} text-muted`}>
          Cancel
        </button>
        <h2 className="min-w-0 flex-1 truncate text-center font-semibold">
          {isNew ? 'New Day' : 'Edit Day'} · {routine.name}
        </h2>
        <button
          type="button"
          onClick={save}
          disabled={!name || (!isNew && !dirty)}
          className={`${HEADER_BTN} bg-accent text-white disabled:opacity-40`}
        >
          Save
        </button>
      </header>

      <input
        value={draft.name}
        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
        aria-label="Day name"
        placeholder="Day name"
        enterKeyHint="done"
        className="h-12 w-full rounded-xl bg-surface px-4 text-lg font-semibold outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent"
      />

      {exercises.length === 0 && (
        <p className="p-4 text-center text-muted">No exercises yet. Add some, then tap Save.</p>
      )}
      <SortableList
        items={exercises}
        label={`${draft.name} exercises`}
        onReorder={(activeId, overId) => setExercises(reorderById(exercises, activeId, overId))}
        renderItem={(ex, i, handle) => (
          <DayExerciseCard
            exercise={ex}
            handle={handle}
            onChange={(next) => setExercises(exercises.map((e) => (e.id === next.id ? next : e)))}
            actions={{
              isFirst: i === 0,
              isLast: i === exercises.length - 1,
              onReplace: () => setPicking({ kind: 'replace', exercise: ex }),
              onMove: (delta) => setExercises(moveItem(exercises, i, delta)),
              onRemove: () => setExercises(exercises.filter((e) => e.id !== ex.id)),
            }}
          />
        )}
      />

      <button
        type="button"
        onClick={() => setPicking({ kind: 'add' })}
        className="flex h-12 w-full items-center justify-center gap-1 rounded-xl bg-surface-2 text-accent"
      >
        <Plus className="size-4" aria-hidden /> Add exercises
      </button>

      {picking?.kind === 'add' && (
        <ExercisePicker
          mode="add"
          onClose={() => setPicking(null)}
          onAdd={(picks) => {
            setExercises([...exercises, ...picks.map((p) => newRoutineExercise(p))])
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
            const id = picking.exercise.id
            setExercises(exercises.map((e) => (e.id === id ? replaceRoutineExercise(e, pick) : e)))
            setPicking(null)
          }}
        />
      )}
    </div>
  )
}
