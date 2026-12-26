import { ArrowDown, ArrowUp, MoreVertical, Replace, StickyNote, Trash2 } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { askConfirm } from '@/ui'
import { AnchoredPopover } from './AnchoredPopover'

export type ExerciseMenuActions = {
  readonly isFirst: boolean
  readonly isLast: boolean
  readonly onReplace: () => void
  readonly onMove: (delta: -1 | 1) => void
  readonly onRemove: () => void
}

type Props = {
  readonly name: string
  readonly actions: ExerciseMenuActions
  /** Missing for old exercises without an id, and while notes load. */
  readonly note?: { readonly exists: boolean; readonly onEdit: () => void }
}

const ITEM = 'flex h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-surface-2 disabled:opacity-40'

export const ExerciseMenu = ({ name, actions, note }: Props) => {
  const { t } = useTranslation()

  return (
    <AnchoredPopover
      label={t('exerciseCard.menu.options', { name })}
      trigger={<MoreVertical className="size-5" aria-hidden />}
      triggerClassName="flex size-10 items-center justify-center rounded-full hover:bg-surface-2"
    >
      {(close) => (
        <div className="flex flex-col">
          {note && (
            <button type="button" {...close} onClick={note.onEdit} className={ITEM}>
              <StickyNote className="size-4" aria-hidden /> {note.exists ? t('routines.group.editNote') : t('routines.group.addNote')}
            </button>
          )}
          <button type="button" {...close} onClick={actions.onReplace} className={ITEM}>
            <Replace className="size-4" aria-hidden /> {t('exerciseCard.menu.replace')}
          </button>
          <button type="button" {...close} disabled={actions.isFirst} onClick={() => actions.onMove(-1)} className={ITEM}>
            <ArrowUp className="size-4" aria-hidden /> {t('exerciseCard.menu.moveUp')}
          </button>
          <button type="button" {...close} disabled={actions.isLast} onClick={() => actions.onMove(1)} className={ITEM}>
            <ArrowDown className="size-4" aria-hidden /> {t('exerciseCard.menu.moveDown')}
          </button>
          <button
            type="button"
            {...close}
            onClick={() =>
              void askConfirm({
                title: t('exerciseCard.menu.removeTitle', { name }),
                confirmLabel: t('common.remove'),
                tone: 'danger',
              }).then((ok) => ok && actions.onRemove())
            }
            className={`${ITEM} text-danger`}
          >
            <Trash2 className="size-4" aria-hidden /> {t('common.remove')}
          </button>
        </div>
      )}
    </AnchoredPopover>
  )
}
