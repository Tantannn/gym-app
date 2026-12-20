import { MoreHorizontal } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import type { RoutineDay } from '../types'
import type { DragHandle } from '../exercise-card/SortableList'
import { NoteCard } from '../note/NoteCard'

type Props = {
  readonly day: RoutineDay
  readonly handle: DragHandle
  /** Open in the panel: ringed so it's findable after closing it. */
  readonly selected: boolean
  readonly onOpen: () => void
  readonly onStart: () => void
  readonly onMenu: (x: number, y: number) => void
}

/**
 * Card: the whole card opens the day's details page; "⋯", Start and the drag grip sit above it.
 * Buttons can't nest, so the name button stretches an invisible layer (::after) over the card.
 */
export const DayCard = ({ day, handle, selected, onOpen, onStart, onMenu }: Props) => {
  const { t } = useTranslation()

  const summary = day.exercises.map((e) => e.name).join(', ')
  return (
    <article
      aria-label={day.name}
      onContextMenu={(e) => {
        e.preventDefault()
        onMenu(e.clientX, e.clientY)
      }}
      className={`relative rounded-2xl bg-surface p-4 transition-colors hover:bg-surface-2 ${selected ? 'ring-2 ring-accent' : ''}`}
    >
      <div className="flex items-center gap-1">
        <span className="relative z-10 flex">{handle}</span>
        <h3 className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpen}
            aria-current={selected ? 'true' : undefined}
            data-ripple-host="article"
            className="block w-full truncate text-left text-lg font-semibold outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {day.name}
          </button>
        </h3>
        <button
          type="button"
          aria-haspopup="menu"
          aria-label={t('routines.card.moreActions', { name: day.name })}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            onMenu(r.right, r.bottom)
          }}
          className="relative z-10 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-line/50"
        >
          <MoreHorizontal className="size-5" aria-hidden />
        </button>
      </div>
      <p className="mt-1 line-clamp-2 text-muted">{summary || t('routines.card.noExercises')}</p>
      {day.note?.trim() && (
        <div className="mt-2">
          <NoteCard note={day.note.trim()} tone="routine" clamp />
        </div>
      )}
      <button
        type="button"
        onClick={onStart}
        aria-label={t('routines.card.startAria', { name: day.name })}
        className="relative z-10 mt-3 h-12 w-full rounded-xl bg-accent font-semibold text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {t('routines.card.start')}
      </button>
    </article>
  )
}
