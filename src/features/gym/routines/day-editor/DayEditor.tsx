import { Pencil, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useUid } from '@/features/auth'
import { useTranslation } from '@/core/i18n'
import { useBackHandler } from '@/core/backButton'
import { askConfirm } from '@/ui'
import { updateRoutine } from '../../data/gymRepo'
import { moveItem, newRoutineExercise, patchDay, reorderById, replaceRoutineExercise, type ExercisePick } from '../routineLogic'
import type { Routine, RoutineDay, RoutineExercise } from '../../types'
import { supersetActions } from '../../exercise-card/superset/supersetLogic'
import { SortableList } from '../../exercise-card/SortableList'
import { ExercisePicker } from '../../exercise/picker/ExercisePicker'
import { confirmDuplicatePicks } from '../../exercise/picker/confirmDuplicatePicks'
import { DayExerciseCard } from './DayExerciseCard'

type Props = {
  readonly routine: Routine
  /** The day as stored, or a fresh one (`isNew`) that only exists here until Save. */
  readonly day: RoutineDay
  readonly isNew: boolean
  readonly onClose: () => void
}

type Picking = { readonly kind: 'add' } | { readonly kind: 'replace'; readonly exercise: RoutineExercise }

/**
 * Hevy-style: every change edits a local draft; Save writes it in one go, Cancel asks before throwing it away.
 * Parent renders with key={day.id} so the draft resets per day.
 */
export const DayEditor = ({ routine, day, isNew, onClose }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()

  const [draft, setDraft] = useState<RoutineDay>(day)
  const [picking, setPicking] = useState<Picking | null>(null)

  const exercises = draft.exercises
  const dirty = draft !== day
  const name = draft.name.trim()
  // Red only after the user empties the name, not on a fresh day that has none yet.
  const nameCleared = !name && draft.name !== day.name

  const setExercises = (next: RoutineExercise[]) => setDraft((d) => ({ ...d, exercises: next }))

  const save = () => {
    if (!name) return
    const saved = { ...draft, name }
    // Patch the latest stored days, so a reorder elsewhere since opening isn't overwritten.
    const days = isNew ? [...routine.days, saved] : patchDay(routine.days, day.id, { name, exercises })
    updateRoutine(uid, routine.id, { days })
    onClose()
  }

  const addPicked = async (picks: readonly ExercisePick[]) => {
    setPicking(null)
    const toAdd = await confirmDuplicatePicks(picks, exercises)
    // Functional update: the draft may have changed while the confirm was open.
    setDraft((d) => ({ ...d, exercises: [...d.exercises, ...toAdd.map((p) => newRoutineExercise(p))] }))
  }

  const cancel = async () => {
    if (
      !dirty ||
      (await askConfirm({
        title: isNew ? t('routines.editor.discardNewTitle') : t('routines.editor.discardChangesTitle'),
        message: isNew ? t('routines.editor.discardNewMessage') : t('routines.editor.discardChangesMessage'),
        confirmLabel: t('routines.editor.discard'),
        cancelLabel: t('routines.editor.keepEditing'),
        tone: 'danger',
      }))
    )
      onClose()
  }

  useBackHandler(() => void cancel())

  return (
    <div className="space-y-3 pb-4">
      {/* Same bar as the active workout: icon left, editable name, accent action right. */}
      <div className="sticky top-0 z-10 -mx-4 border-b border-line bg-bg px-4">
        <header className="flex items-center gap-2 py-2">
          <button
            type="button"
            onClick={() => void cancel()}
            aria-label={t('routines.editor.cancelEditing')}
            className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <X className="size-6" aria-hidden />
          </button>
          <label className="group flex min-w-0 flex-1 cursor-text items-center gap-1.5 rounded-lg px-2 py-1 focus-within:bg-surface-2 hover:bg-surface-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs text-muted">
                {isNew ? t('routines.editor.newDayOf', { routine: routine.name }) : t('routines.editor.editingOf', { routine: routine.name })}
              </span>
              <input
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                aria-label={t('routines.editor.dayName')}
                aria-invalid={nameCleared}
                placeholder={t('routines.editor.namePlaceholder')}
                enterKeyHint="done"
                className={`w-full bg-transparent text-lg font-semibold outline-none ${nameCleared ? 'placeholder:text-danger' : 'placeholder:text-muted'}`}
              />
            </span>
            <Pencil className="size-4 shrink-0 text-muted group-focus-within:text-accent" aria-hidden />
          </label>
          <button
            type="button"
            onClick={save}
            disabled={!name || (!isNew && !dirty)}
            className="h-10 shrink-0 rounded-lg bg-accent px-4 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40"
          >
            {t('common.save')}
          </button>
        </header>
      </div>

      {exercises.length === 0 && (
        <p className="p-4 text-center text-muted">{t('routines.editor.empty')}</p>
      )}
      <SortableList
        items={exercises}
        label={t('routines.editor.exercises', { name: draft.name })}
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
              superset: supersetActions(exercises, i, setExercises),
            }}
          />
        )}
      />

      <button
        type="button"
        onClick={() => setPicking({ kind: 'add' })}
        className="flex h-12 w-full items-center justify-center gap-1 rounded-xl bg-surface-2 text-accent"
      >
        <Plus className="size-4" aria-hidden /> {t('picker.addExercises')}
      </button>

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
