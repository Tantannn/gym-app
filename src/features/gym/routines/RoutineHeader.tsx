import { ChevronDown, ChevronRight, MoreHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from '@/core/i18n'
import { IconButton, InlineTitle, Pressable } from '@/ui'

type Rename = {
  readonly onSave: (name: string) => void
  readonly onDone: () => void
}

type Props = {
  /** Drag handle for reordering routines. */
  readonly handle: ReactNode
  readonly name: string
  readonly collapsed: boolean
  readonly controlsId: string
  readonly onToggle: () => void
  readonly onMenu: (x: number, y: number) => void
  readonly menuOpen: boolean
  readonly rename: Rename | null
}

/** Folder-style row: caret + name in muted text, "⋯" always visible. */
export const RoutineHeader = (props: Props) => {
  const { handle, name, collapsed, controlsId, onToggle, onMenu, menuOpen, rename } = props

  const { t } = useTranslation()

  if (rename) {
    return (
      <div className="flex min-h-11 items-center pr-1">
        <InlineTitle title={name} label={t('routines.group.routineName')} onSave={rename.onSave} onDone={rename.onDone} />
      </div>
    )
  }

  const Caret = collapsed ? ChevronRight : ChevronDown
  return (
    <div className="flex min-h-11 items-center gap-0.5">
      {handle}
      <h2 className="min-w-0 flex-1">
        <Pressable
          aria-expanded={!collapsed}
          aria-controls={controlsId}
          onClick={onToggle}
          className="flex h-11 max-w-full items-center gap-2 rounded-md pr-2 text-lg text-muted"
        >
          <Caret className="size-5 shrink-0" aria-hidden />
          <span className="truncate">{name}</span>
        </Pressable>
      </h2>
      <IconButton
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={t('exerciseCard.menu.options', { name })}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          onMenu(r.left, r.bottom + 4)
        }}
      >
        <MoreHorizontal className="size-5" aria-hidden />
      </IconButton>
    </div>
  )
}
