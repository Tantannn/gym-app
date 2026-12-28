import { useTranslation } from '@/core/i18n'
import { useUid } from '@/features/auth'
import { saveExerciseNote } from '../../data/gymRepo'
import { useExerciseNote } from '../../data/useGymData'
import { askNote } from '../../note/askNote'
import { ExerciseNoteCard } from '../../note/ExerciseNoteCard'
import { ExerciseInfoButton } from '../../exercise/media/ExerciseInfoButton'
import { ExerciseMenu, type ExerciseMenuActions } from './ExerciseMenu'
import { WeightSuggestion, type WeightSuggestionData } from './WeightSuggestion'
import { BarChip } from './BarChip'
import type { BarProps } from './barProps'
import { RestChip } from './RestChip'
import { CHIP } from '../styles'
import { SupersetBadge } from '../superset/SupersetBadge'
import type { DragHandle } from '../SortableList'

type Props = {
  readonly name: string
  /** Missing on workouts logged before the exercise library existed. */
  readonly exerciseId?: string
  readonly restSec: number
  readonly onRestChange: (sec: number) => void
  readonly handle: DragHandle
  readonly actions: ExerciseMenuActions
  /** Shown for exercises with an id; toggles per-side weight entry. */
  readonly perSide?: { readonly on: boolean; readonly onToggle: () => void }
  /** Barbells only: this exercise's bar weight. Shown joined to Per side, only while it is on (the bar is what turns a side into a total). */
  readonly bar?: BarProps
  /** Live workouts only: ask reps in reserve after each tick. */
  readonly rir?: { readonly on: boolean; readonly onToggle: () => void }
  readonly suggestion?: WeightSuggestionData
}

export const ExerciseHeader = ({ name, exerciseId, restSec, onRestChange, handle, actions, perSide, bar, rir, suggestion }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()
  const note = useExerciseNote(exerciseId)

  const editNote = async (id: string, before: string) => {
    const next = await askNote(t('routines.group.noteTitle', { name }), before)
    if (next !== null) saveExerciseNote(uid, id, next)
  }

  // Not offered until notes have loaded: "Add note" would overwrite one this device hasn't downloaded yet.
  const noteAction =
    exerciseId && note !== undefined ? { exists: note !== '', onEdit: () => void editNote(exerciseId, note) } : undefined

  return (
    <header className="space-y-3">
      <SupersetBadge letter={actions.superset.letter} />
      <div className="flex items-center gap-2">
        {handle}
        <h3 className="flex min-w-0 flex-1">
          <ExerciseInfoButton exercise={{ exerciseId, name }} withName />
        </h3>
        <ExerciseMenu name={name} actions={actions} note={noteAction} />
      </div>
      <ExerciseNoteCard exerciseId={exerciseId} />
      <div className="flex flex-wrap gap-2">
        <RestChip name={name} restSec={restSec} onChange={onRestChange} />
        {perSide && (
          <div className="flex">
            <button
              type="button"
              aria-pressed={perSide.on}
              onClick={perSide.onToggle}
              title={t('exerciseCard.perSideHint')}
              className={`${CHIP} transition-colors ${perSide.on ? 'bg-accent/15 text-accent' : ''} ${perSide.on && bar ? 'rounded-r-none' : ''}`}
            >
              {t('exerciseCard.perSide')}
            </button>
            {perSide.on && bar && <BarChip name={name} {...bar} />}
          </div>
        )}
        {rir && (
          <button
            type="button"
            aria-pressed={rir.on}
            onClick={rir.onToggle}
            title={t('exerciseCard.rirHint')}
            className={`${CHIP} transition-colors ${rir.on ? 'bg-accent/15 text-accent' : ''}`}
          >
            {t('exerciseCard.rir')}
          </button>
        )}
      </div>
      {suggestion && <WeightSuggestion {...suggestion} />}
    </header>
  )
}
