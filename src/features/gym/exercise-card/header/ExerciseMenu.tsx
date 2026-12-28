import { ArrowDown, ArrowUp, Link2, MoreVertical, Replace, StickyNote, Trash2, Unlink2 } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { askConfirm, PopoverItem } from '@/ui'
import type { SupersetActions } from '../superset/supersetLogic'
import { AnchoredPopover } from './AnchoredPopover'

export type ExerciseMenuActions = {
  readonly isFirst: boolean
  readonly isLast: boolean
  readonly onReplace: () => void
  readonly onMove: (delta: -1 | 1) => void
  readonly onRemove: () => void
  readonly superset: SupersetActions
}

type Props = {
  readonly name: string
  readonly actions: ExerciseMenuActions
  /** Missing for old exercises without an id, and while notes load. */
  readonly note?: { readonly exists: boolean; readonly onEdit: () => void }
}

export const ExerciseMenu = ({ name, actions, note }: Props) => {
  const { t } = useTranslation()

  const { onLinkNext, onUnlink } = actions.superset

  return (
    <AnchoredPopover
      label={t('exerciseCard.menu.options', { name })}
      trigger={<MoreVertical className="size-5" aria-hidden />}
      triggerClassName="flex size-10 items-center justify-center rounded-full hover:bg-surface-2"
    >
      {(close) => (
        <div className="flex flex-col">
          {note && (
            <PopoverItem {...close} onClick={note.onEdit}>
              <StickyNote className="size-4" aria-hidden /> {note.exists ? t('routines.group.editNote') : t('routines.group.addNote')}
            </PopoverItem>
          )}
          <PopoverItem {...close} onClick={actions.onReplace}>
            <Replace className="size-4" aria-hidden /> {t('exerciseCard.menu.replace')}
          </PopoverItem>
          <PopoverItem {...close} disabled={actions.isFirst} onClick={() => actions.onMove(-1)}>
            <ArrowUp className="size-4" aria-hidden /> {t('exerciseCard.menu.moveUp')}
          </PopoverItem>
          <PopoverItem {...close} disabled={actions.isLast} onClick={() => actions.onMove(1)}>
            <ArrowDown className="size-4" aria-hidden /> {t('exerciseCard.menu.moveDown')}
          </PopoverItem>
          {onLinkNext && (
            <PopoverItem {...close} onClick={onLinkNext}>
              <Link2 className="size-4" aria-hidden /> {t('exerciseCard.superset.linkNext')}
            </PopoverItem>
          )}
          {onUnlink && (
            <PopoverItem {...close} onClick={onUnlink}>
              <Unlink2 className="size-4" aria-hidden /> {t('exerciseCard.superset.unlink')}
            </PopoverItem>
          )}
          <PopoverItem
            danger
            {...close}
            onClick={() =>
              void askConfirm({
                title: t('exerciseCard.menu.removeTitle', { name }),
                confirmLabel: t('common.remove'),
                tone: 'danger',
              }).then((ok) => ok && actions.onRemove())
            }
          >
            <Trash2 className="size-4" aria-hidden /> {t('common.remove')}
          </PopoverItem>
        </div>
      )}
    </AnchoredPopover>
  )
}
