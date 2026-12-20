import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { MAX_WEIGHT_KG } from '../../types'
import { displayWeight, hasPerSide, prefsForExercise, storedWeight, type WeightEntry } from '../../weight/weightLogic'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { NUM_INPUT } from '../styles'
import { PerSideTotal } from './PerSideTotal'

type Props = {
  readonly totalKg: number | null
  /** Picks this exercise's bar for per-side maths. */
  readonly exerciseId: string | undefined
  readonly entry: WeightEntry
  readonly label: string
  readonly onChange: (totalKg: number | null) => void
}

/**
 * Shows/accepts per-side or total in kg/lb; always reports the stored total in kg.
 * The wrapper is always there: adding it only once a value exists would remount the input and drop focus
 * on the first digit. Barbell/dumbbell show the other figure (total or per side) inside the box's bottom.
 */
export const WeightInput = ({ totalKg, exerciseId, entry, label, onChange }: Props) => {
  const prefs = prefsForExercise(useWeightPrefs(), exerciseId)
  const { t } = useTranslation()

  // While typing, keep the raw text so "20." or "132.5" aren't reformatted mid-keystroke.
  const [draft, setDraft] = useState<string | null>(null)

  const shown = totalKg === null ? '' : String(displayWeight(totalKg, entry, prefs))
  const captioned = hasPerSide(exerciseId) && totalKg !== null

  const handle = (text: string) => {
    setDraft(text)
    const n = Number(text)
    if (text.trim() === '' || !Number.isFinite(n)) return onChange(null)
    onChange(Math.min(MAX_WEIGHT_KG, Math.max(0, storedWeight(Math.max(0, n), entry, prefs))))
  }

  return (
    <div className="relative">
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        value={draft ?? shown}
        onChange={(e) => handle(e.target.value)}
        onBlur={() => setDraft(null)}
        aria-label={t(entry === 'perSide' ? 'exerciseCard.fields.weightUnitPerSide' : 'exerciseCard.fields.weightUnit', {
          label,
          unit: prefs.unit,
        })}
        placeholder="—"
        className={`${NUM_INPUT} ${captioned ? 'pb-3 leading-none' : ''}`}
      />
      {hasPerSide(exerciseId) && <PerSideTotal totalKg={totalKg} entry={entry} exerciseId={exerciseId} />}
    </div>
  )
}
