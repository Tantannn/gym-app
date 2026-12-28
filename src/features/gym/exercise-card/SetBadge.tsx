import { X } from 'lucide-react'
import { useState } from 'react'
import { Drawer } from 'vaul'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { Pressable } from '@/ui'
import type { SetKind } from '../types'
import { SET_BADGE, SET_KIND_TEXT } from './styles'

type Props = {
  /** Letter or working-set number (from setLabels). */
  readonly label: string
  readonly kind: SetKind
  /** 1-based row position, for the accessible name. */
  readonly position: number
  readonly onKindChange: (kind: SetKind) => void
  readonly onRemove: () => void
}

const OPTIONS = [
  { kind: 'warmup', mark: 'W', name: 'exerciseCard.setKind.warmupName', hint: 'exerciseCard.setKind.warmupHint' },
  { kind: 'normal', mark: '1', name: 'exerciseCard.setKind.normalName', hint: 'exerciseCard.setKind.normalHint' },
  { kind: 'failure', mark: 'F', name: 'exerciseCard.setKind.failureName', hint: 'exerciseCard.setKind.failureHint' },
  { kind: 'drop', mark: 'D', name: 'exerciseCard.setKind.dropName', hint: 'exerciseCard.setKind.dropHint' },
] as const satisfies readonly { kind: SetKind; mark: string; name: string; hint: string }[]

const ROW =
  'flex h-14 w-full items-center gap-4 px-4 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent'

/** The set number opens a sheet to pick the set type or remove the set (like Hevy). */
export const SetBadge = ({ label, kind, position, onKindChange, onRemove }: Props) => {
  const { t } = useTranslation()

  const [open, setOpen] = useState(false)

  useBackHandler(() => setOpen(false), open)

  const pick = (action: () => void) => {
    setOpen(false)
    action()
  }

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger
        aria-label={t('exerciseCard.setKind.typeLabel', {
          position,
          name: t(OPTIONS.find((o) => o.kind === kind)?.name ?? 'exerciseCard.setKind.normalName'),
        })}
        className={`${SET_BADGE} focus-visible:outline-2 focus-visible:outline-accent ${SET_KIND_TEXT[kind]}`}
      >
        {label}
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Drawer.Content className="pb-safe fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-3xl bg-surface text-fg outline-none">
          <div className="mx-auto mt-3 mb-4 h-1.5 w-12 rounded-full bg-line" aria-hidden />
          <Drawer.Title className="border-b border-line pb-4 text-center text-lg font-semibold">{t('exerciseCard.setKind.selectType')}</Drawer.Title>
          <Drawer.Description className="sr-only">{t('exerciseCard.setKind.position', { position })}</Drawer.Description>
          <ul className="m-4 divide-y divide-line overflow-hidden rounded-2xl bg-bg">
            {OPTIONS.map((o) => (
              <li key={o.kind}>
                <Pressable
                  aria-current={o.kind === kind}
                  onClick={() => pick(() => o.kind !== kind && onKindChange(o.kind))}
                  className={ROW}
                >
                  <span className={`w-6 text-center text-xl font-bold ${SET_KIND_TEXT[o.kind]}`}>{o.mark}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{t(o.name)}</span>
                    <span className="block truncate text-xs text-muted">{t(o.hint)}</span>
                  </span>
                  {o.kind === kind && <span className="size-2 rounded-full bg-accent" aria-hidden />}
                </Pressable>
              </li>
            ))}
            <li>
              <Pressable onClick={() => pick(onRemove)} className={ROW}>
                <X className="size-6 text-danger" aria-hidden />
                <span className="font-medium">{t('exerciseCard.setKind.removeSet')}</span>
              </Pressable>
            </li>
          </ul>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
