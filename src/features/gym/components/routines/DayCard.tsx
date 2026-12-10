import { MoreHorizontal } from 'lucide-react'
import type { RoutineDay } from '../../types'
import type { DragHandle } from '../exercise-card/SortableList'

type Props = {
  readonly day: RoutineDay
  readonly handle: DragHandle
  /** Open in the panel: ringed so it's findable after closing it. */
  readonly selected: boolean
  readonly onOpen: () => void
  readonly onStart: () => void
  readonly onMenu: (x: number, y: number) => void
}

/** Card: name (opens the day's details page), "⋯", exercise summary, full-width Start. */
export const DayCard = ({ day, handle, selected, onOpen, onStart, onMenu }: Props) => {
  const summary = day.exercises.map((e) => e.name).join(', ')
  return (
    <article
      aria-label={day.name}
      onContextMenu={(e) => {
        e.preventDefault()
        onMenu(e.clientX, e.clientY)
      }}
      className={`rounded-2xl bg-surface p-4 ${selected ? 'ring-2 ring-accent' : ''}`}
    >
      <div className="flex items-center gap-1">
        {handle}
        <h3 className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpen}
            aria-current={selected ? 'true' : undefined}
            className="block w-full truncate rounded-md text-left text-lg font-semibold focus-visible:outline-2 focus-visible:outline-accent"
          >
            {day.name}
          </button>
        </h3>
        <button
          type="button"
          aria-haspopup="menu"
          aria-label={`More actions for ${day.name}`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            onMenu(r.right, r.bottom)
          }}
          className="-mr-2 flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-surface-2"
        >
          <MoreHorizontal className="size-5" aria-hidden />
        </button>
      </div>
      <p className="mt-1 line-clamp-2 text-muted">{summary || 'No exercises yet'}</p>
      <button
        type="button"
        onClick={onStart}
        aria-label={`Start ${day.name}`}
        className="mt-3 h-12 w-full rounded-xl bg-accent font-semibold text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Start Workout
      </button>
    </article>
  )
}
