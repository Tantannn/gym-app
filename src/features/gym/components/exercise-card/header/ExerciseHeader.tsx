import { ExerciseInfoButton } from '../../media/ExerciseInfoButton'
import { ExerciseMenu, type ExerciseMenuActions } from './ExerciseMenu'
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
}

export const ExerciseHeader = ({ name, exerciseId, restSec, onRestChange, handle, actions, perSide }: Props) => (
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
        <button
          type="button"
          aria-pressed={perSide.on}
          onClick={perSide.onToggle}
          title="Enter weight for one side of the bar; the bar and other side are added"
          className={`${CHIP} transition-colors ${perSide.on ? 'bg-accent/15 text-accent' : ''}`}
        >
          Per side
        </button>
      )}
    </div>
  </header>
)
