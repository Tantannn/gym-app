import { Minus, Plus } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { Pressable, ToggleChip } from '@/ui'
import { REST_STEP_SEC } from '../../types'
import { formatDuration } from '../sessionLogic'

const STEP = 'flex size-9 items-center justify-center rounded-lg bg-surface-2 disabled:opacity-40'

type Props = {
  readonly sec: number
  readonly minSec: number
  readonly maxSec: number
  readonly presets: readonly number[]
  readonly onChange: (sec: number) => void
}

/** A length of time: 15 s steps around the value, and presets to jump to. */
export const DurationPicker = ({ sec, minSec, maxSec, presets, onChange }: Props) => {
  const { t } = useTranslation()

  const step = (delta: number) => onChange(Math.min(maxSec, Math.max(minSec, sec + delta)))

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Pressable
          disabled={sec <= minSec}
          onClick={() => step(-REST_STEP_SEC)}
          aria-label={t('exerciseCard.rest.less', { count: REST_STEP_SEC })}
          className={STEP}
        >
          <Minus className="size-4" aria-hidden />
        </Pressable>
        <span className="font-mono text-lg tabular-nums" aria-live="polite">
          {formatDuration(sec)}
        </span>
        <Pressable
          disabled={sec >= maxSec}
          onClick={() => step(REST_STEP_SEC)}
          aria-label={t('exerciseCard.rest.more', { count: REST_STEP_SEC })}
          className={STEP}
        >
          <Plus className="size-4" aria-hidden />
        </Pressable>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {presets.map((p) => (
          <ToggleChip key={p} aria-pressed={p === sec} onClick={() => onChange(p)} active={p === sec} className="h-8 text-sm">
            {formatDuration(p)}
          </ToggleChip>
        ))}
      </div>
    </div>
  )
}
