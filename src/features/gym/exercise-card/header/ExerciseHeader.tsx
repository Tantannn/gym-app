import { useTranslation } from '@/core/i18n'
import { ExerciseInfoButton } from '../../exercise/media/ExerciseInfoButton'
import { ExerciseMenu, type ExerciseMenuActions } from './ExerciseMenu'
import { ExerciseNote, type ExerciseNoteData } from './ExerciseNote'
import { BarChip } from './BarChip'
import type { BarProps } from './barProps'
import { RestChip } from './RestChip'
import { CHIP } from '../styles'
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
  /** Information line under the chips (weight suggestion, stall). */
  readonly note?: ExerciseNoteData
}

export const ExerciseHeader = ({ name, exerciseId, restSec, onRestChange, handle, actions, perSide, bar, rir, note }: Props) => {
  const { t } = useTranslation()

  return (
    <header className="space-y-3">
      <div className="flex items-center gap-2">
        {handle}
        <h3 className="flex min-w-0 flex-1">
          <ExerciseInfoButton exercise={{ exerciseId, name }} withName />
        </h3>
        <ExerciseMenu name={name} actions={actions} />
      </div>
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
      {note && <ExerciseNote note={note} />}
    </header>
  )
}
