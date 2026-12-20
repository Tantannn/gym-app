import { useTranslation } from '@/core/i18n'
import { parseBoundedNumber } from '../../workout/sessionLogic'
import { NUM_INPUT } from '../../exercise-card/styles'

type Props = {
  readonly durationSec: number
  readonly onChange: (durationSec: number) => void
}

const INPUT = `${NUM_INPUT} w-16 bg-bg`

/** Total workout time as hours + minutes (seconds drop to 0 once edited). */
export const DurationField = ({ durationSec, onChange }: Props) => {
  const { t } = useTranslation()

  const hours = Math.floor(durationSec / 3600)
  const minutes = Math.floor((durationSec % 3600) / 60)
  const set = (h: number, m: number) => onChange(h * 3600 + m * 60)

  return (
    <fieldset className="flex items-center gap-2 rounded-xl bg-surface px-4 py-2">
      <legend className="sr-only">{t('workout.duration')}</legend>
      <span aria-hidden className="flex-1 text-muted">
        {t('workout.duration')}
      </span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={23}
        value={hours}
        onChange={(e) => set(parseBoundedNumber(e.target.value, 23, true) ?? 0, minutes)}
        aria-label={t('history.editor.hours')}
        className={INPUT}
      />
      <span className="text-sm text-muted">h</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={59}
        value={minutes}
        onChange={(e) => set(hours, parseBoundedNumber(e.target.value, 59, true) ?? 0)}
        aria-label={t('history.editor.minutes')}
        className={INPUT}
      />
      <span className="text-sm text-muted">min</span>
    </fieldset>
  )
}
