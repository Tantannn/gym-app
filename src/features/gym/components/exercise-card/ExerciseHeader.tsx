import { ExerciseInfoButton } from '../media/ExerciseInfoButton'
import { ExerciseMenu, type ExerciseMenuActions } from './ExerciseMenu'
import { RestChip } from './RestChip'
import type { DragHandle } from './SortableList'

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
  <header className="flex items-center gap-2">
    {handle}
    <ExerciseInfoButton exercise={{ exerciseId, name }} />
    <h3 className="min-w-0 flex-1 truncate font-semibold">{name}</h3>
    {perSide && (
      <button
        type="button"
        aria-pressed={perSide.on}
        onClick={perSide.onToggle}
        title="Enter weight for one side of the bar; the bar and other side are added"
        className={`h-8 shrink-0 rounded-full px-2.5 text-xs font-medium transition-colors ${perSide.on ? 'bg-accent/15 text-accent' : 'bg-surface-2 text-muted'}`}
      >
        Per side
      </button>
    )}
    <RestChip name={name} restSec={restSec} onChange={onRestChange} />
    <ExerciseMenu name={name} actions={actions} />
  </header>
)
