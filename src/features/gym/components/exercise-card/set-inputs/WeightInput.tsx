import { useState } from 'react'
import { MAX_WEIGHT_KG } from '../../../types'
import { displayWeight, prefsForExercise, storedWeight, type WeightEntry } from '../../../weight/weightLogic'
import { useWeightPrefs } from '../../../weight/weightPrefs'
import { NUM_INPUT } from '../styles'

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
 * Always the same bare <input>: wrapping it only when a value exists would remount it and drop focus
 * on the first digit. The per-side bar total is the row's job (PerSideTotal).
 */
export const WeightInput = ({ totalKg, exerciseId, entry, label, onChange }: Props) => {
  const prefs = prefsForExercise(useWeightPrefs(), exerciseId)
  // While typing, keep the raw text so "20." or "132.5" aren't reformatted mid-keystroke.
  const [draft, setDraft] = useState<string | null>(null)
  const shown = totalKg === null ? '' : String(displayWeight(totalKg, entry, prefs))

  const handle = (text: string) => {
    setDraft(text)
    const n = Number(text)
    if (text.trim() === '' || !Number.isFinite(n)) return onChange(null)
    onChange(Math.min(MAX_WEIGHT_KG, Math.max(0, storedWeight(Math.max(0, n), entry, prefs))))
  }

  return (
    <input
      type="number"
      inputMode="decimal"
      min={0}
      step="any"
      value={draft ?? shown}
      onChange={(e) => handle(e.target.value)}
      onBlur={() => setDraft(null)}
      aria-label={`${label} (${entry === 'perSide' ? `${prefs.unit} per side` : prefs.unit})`}
      placeholder="—"
      className={NUM_INPUT}
    />
  )
}
