import { useTranslation } from '@/core/i18n'
import { place } from '@/ui'
import { MAX_RIR } from '../../types'

type Props = {
  /** The tick button's box; the popover opens just above it. */
  readonly anchor: DOMRect
  /** e.g. "Set 2", for the group's accessible name. */
  readonly label: string
  readonly rir: number | null
  readonly onPick: (rir: number) => void
  readonly onClose: () => void
}

const OPTIONS = Array.from({ length: MAX_RIR + 1 }, (_, i) => i)

/** Opens after a tick on an exercise that tracks RIR. Tapping outside skips it (native light dismiss). */
export const RirPicker = ({ anchor, label, rir, onPick, onClose }: Props) => {
  const { t } = useTranslation()

  return (
    <div
      popover="auto"
      ref={(el) => {
        if (!el || el.matches(':popover-open')) return
        el.showPopover()
        place(el, anchor.right - el.offsetWidth, anchor.top - 4, 'up')
      }}
      onToggle={(e) => {
        if (e.newState === 'closed') onClose()
      }}
      role="group"
      aria-label={t('exerciseCard.setRow.rirGroup', { label })}
      className="fixed inset-auto m-0 rounded-xl border border-line bg-surface p-2 text-fg shadow-lg"
    >
      <p className="mb-1.5 px-1 text-xs text-muted">{t('exerciseCard.setRow.rirQuestion')}</p>
      <div className="flex gap-1">
        {OPTIONS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={v === rir}
            onClick={() => {
              onPick(v)
              onClose()
            }}
            className={`h-10 min-w-10 rounded-lg px-2 font-semibold tabular-nums ${v === rir ? 'bg-accent text-white' : 'bg-surface-2'}`}
          >
            {v === MAX_RIR ? `${v}+` : v}
          </button>
        ))}
      </div>
    </div>
  )
}
