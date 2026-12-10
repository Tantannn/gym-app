import { ChevronDown, ChevronRight, MoreHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { InlineTitle } from '@/ui'

type Rename = {
  readonly onSave: (name: string) => void
  readonly onDone: () => void
}

type Props = {
  /** Drag handle for reordering routines. */
  readonly handle: ReactNode
  readonly name: string
  readonly dayCount: number
  readonly collapsed: boolean
  readonly controlsId: string
  readonly onToggle: () => void
  readonly onMenu: (x: number, y: number) => void
  readonly menuOpen: boolean
  readonly rename: Rename | null
}

/** Folder-style row: caret + "Name (n)" in muted text, "⋯" always visible. */
export const RoutineHeader = (props: Props) => {
  const { handle, name, dayCount, collapsed, controlsId, onToggle, onMenu, menuOpen, rename } = props
  if (rename) {
    return (
      <div className="flex min-h-11 items-center pr-1">
        <InlineTitle title={name} label="Routine name" onSave={rename.onSave} onDone={rename.onDone} />
      </div>
    )
  }

  const Caret = collapsed ? ChevronRight : ChevronDown
  return (
    <div className="flex min-h-11 items-center gap-0.5">
      {handle}
      <h2 className="min-w-0 flex-1">
        <button
          type="button"
          aria-expanded={!collapsed}
          aria-controls={controlsId}
          onClick={onToggle}
          className="flex h-11 max-w-full items-center gap-2 rounded-md pr-2 text-lg text-muted focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Caret className="size-5 shrink-0" aria-hidden />
          <span className="truncate">{name}</span>
          <span className="shrink-0 tabular-nums">({dayCount})</span>
        </button>
      </h2>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`${name} options`}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          onMenu(r.left, r.bottom + 4)
        }}
        className="flex size-11 items-center justify-center rounded-full hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        <MoreHorizontal className="size-5" aria-hidden />
      </button>
    </div>
  )
}
