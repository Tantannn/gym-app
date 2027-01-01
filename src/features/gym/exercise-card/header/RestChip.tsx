import { Timer } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { Pressable } from '@/ui'
import { DurationPicker } from '../../workout/clock/DurationPicker'
import { REST_PRESETS } from '../../workout/clock/restPresets'
import { formatDuration } from '../../workout/sessionLogic'
import { MAX_REST_SEC } from '../../types'
import { AnchoredPopover } from './AnchoredPopover'
import { CHIP } from '../styles'

type Props = {
  readonly name: string
  readonly restSec: number
  readonly onChange: (sec: number) => void
}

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
          <DurationPicker sec={restSec} minSec={0} maxSec={MAX_REST_SEC} presets={REST_PRESETS} onChange={onChange} />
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
