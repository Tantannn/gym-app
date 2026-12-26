import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { parseBoundedNumber } from '../../workout/sessionLogic'
import {
  displayToMetres,
  distanceUnit,
  formatDuration,
  metresToDisplay,
  parseDuration,
  type SetValues,
  type Track,
} from '../../log/trackLogic'
import { MAX_REPS } from '../../types'
import type { WeightEntry, WeightUnit } from '../../weight/weightLogic'
import { NUM_INPUT } from '../styles'
import { RunningTime, SetTimerButton, type SetTimerProps } from './SetTimer'
import { WeightInput } from './WeightInput'

type Props = {
  readonly track: Track
  /** For the exercise's own bar weight in per-side entry. */
  readonly exerciseId: string | undefined
  readonly entry: WeightEntry
  readonly unit: WeightUnit
  readonly values: SetValues
  readonly label: string
  readonly onChange: (patch: Partial<SetValues>) => void
  /** Live, unticked sets: time-only exercises get a start/stop button. */
  readonly timer?: SetTimerProps
}

/** Text field with a raw draft while focused, so "1:" or "5." aren't reformatted mid-typing. */
const DraftInput = ({
  shown,
  parse,
  onValue,
  label,
  inputMode,
  placeholder = '—',
}: {
  readonly shown: string
  readonly parse: (text: string) => number | null
  readonly onValue: (v: number | null) => void
  readonly label: string
  readonly inputMode: 'decimal' | 'numeric'
  readonly placeholder?: string
}) => {
  const [draft, setDraft] = useState<string | null>(null)

  return (
      <input
        type="text"
        inputMode={inputMode}
        value={draft ?? shown}
        onChange={(e) => {
          setDraft(e.target.value)
          onValue(parse(e.target.value))
        }}
        onBlur={() => setDraft(null)}
        aria-label={label}
        placeholder={placeholder}
        className={NUM_INPUT}
      />
  )
}

const RepsInput = ({ values, label, onChange }: Pick<Props, 'values' | 'label' | 'onChange'>) => {
  const { t } = useTranslation()

  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={MAX_REPS}
      value={values.reps ?? ''}
      onChange={(e) => onChange({ reps: parseBoundedNumber(e.target.value, MAX_REPS, true) })}
      aria-label={t('exerciseCard.fields.reps', { label })}
      placeholder="—"
      className={NUM_INPUT}
    />
  )
}

const TimeInput = ({ values, label, onChange }: Pick<Props, 'values' | 'label' | 'onChange'>) => {
  const { t } = useTranslation()

  return (
    <DraftInput
      shown={values.durationSec === null ? '' : formatDuration(values.durationSec)}
      parse={parseDuration}
      onValue={(durationSec) => onChange({ durationSec })}
      label={t('exerciseCard.fields.time', { label })}
      inputMode="numeric"
      placeholder="0:00"
    />
  )
}

/** The two value cells of a set row; which fields appear depends on the exercise's track. */
export const SetFields = ({ track, exerciseId, entry, unit, values, label, onChange, timer }: Props) => {
  const { t } = useTranslation()

  switch (track) {
    case 'weightReps':
      return (
        <>
          <WeightInput
            totalKg={values.weightKg}
            exerciseId={exerciseId}
            entry={entry}
            label={t('exerciseCard.fields.weight', { label })}
            onChange={(weightKg) => onChange({ weightKg })}
          />
          <RepsInput values={values} label={label} onChange={onChange} />
        </>
      )
    case 'reps':
      return (
        <>
          <span className="text-center text-xs text-muted">{t('exerciseCard.fields.bodyweight')}</span>
          <RepsInput values={values} label={label} onChange={onChange} />
        </>
      )
    case 'duration':
      return (
        <>
          {timer ? <SetTimerButton timer={timer} label={label} /> : <span aria-hidden />}
          {timer && timer.startedAt !== null ? (
            <RunningTime startedAt={timer.startedAt} />
          ) : (
            <TimeInput values={values} label={label} onChange={onChange} />
          )}
        </>
      )
    case 'distanceDuration':
      return (
        <>
          <DraftInput
            shown={values.distanceM === null ? '' : String(metresToDisplay(values.distanceM, unit))}
            parse={(text) => {
              const n = Number(text)
              return text.trim() === '' || !Number.isFinite(n) ? null : displayToMetres(Math.max(0, n), unit)
            }}
            onValue={(distanceM) => onChange({ distanceM })}
            label={t('exerciseCard.fields.distance', { label, unit: distanceUnit(unit) })}
            inputMode="decimal"
          />
          <TimeInput values={values} label={label} onChange={onChange} />
        </>
      )
  }
}
