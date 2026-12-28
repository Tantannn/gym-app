import { Minus, Plus, Timer } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { Pressable, ToggleChip } from '@/ui'
import { formatDuration } from '../../workout/sessionLogic'
import { MAX_REST_SEC, REST_STEP_SEC } from '../../types'
import { AnchoredPopover } from './AnchoredPopover'
import { CHIP } from '../styles'

const PRESETS = [30, 60, 90, 120, 180, 300] as const
const STEP = 'flex size-9 items-center justify-center rounded-lg bg-surface-2 disabled:opacity-40'

type Props = {
  readonly name: string
  readonly restSec: number
  readonly onChange: (sec: number) => void
}

const clamp = (sec: number) => Math.min(MAX_REST_SEC, Math.max(0, sec))

export const RestChip = ({ name, restSec, onChange }: Props) => {
  const { t } = useTranslation()

  const value = formatDuration(restSec)
  return (
    <AnchoredPopover
      label={restSec === 0 ? t('exerciseCard.rest.labelOff', { name }) : t('exerciseCard.rest.label', { name, value })}
      trigger={
        <>
          <Timer className="size-4" aria-hidden />
          {restSec === 0 ? t('exerciseCard.rest.chipOff') : t('exerciseCard.rest.chip', { value })}
        </>
      }
      triggerClassName={CHIP}
    >
      {() => (
        <div className="w-56 space-y-2 p-2">
          <p className="text-xs font-semibold text-muted uppercase">{t('exerciseCard.rest.title')}</p>
          <div className="flex items-center justify-between">
            <Pressable
              disabled={restSec <= 0}
              onClick={() => onChange(clamp(restSec - REST_STEP_SEC))}
              aria-label={t('exerciseCard.rest.less', { count: REST_STEP_SEC })}
              className={STEP}
            >
              <Minus className="size-4" aria-hidden />
            </Pressable>
            <span className="font-mono text-lg tabular-nums" aria-live="polite">
              {value}
            </span>
            <Pressable
              disabled={restSec >= MAX_REST_SEC}
              onClick={() => onChange(clamp(restSec + REST_STEP_SEC))}
              aria-label={t('exerciseCard.rest.more', { count: REST_STEP_SEC })}
              className={STEP}
            >
              <Plus className="size-4" aria-hidden />
            </Pressable>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {PRESETS.map((p) => (
              <ToggleChip
                key={p}
                aria-pressed={p === restSec}
                onClick={() => onChange(p)}
                active={p === restSec}
                className="h-8 text-sm"
              >
                {formatDuration(p)}
              </ToggleChip>
            ))}
          </div>
          <Pressable
            onClick={() => onChange(0)}
            className="h-8 w-full rounded-lg text-sm text-muted hover:bg-surface-2"
          >
            {t('exerciseCard.rest.none')}
          </Pressable>
        </div>
      )}
    </AnchoredPopover>
  )
}
