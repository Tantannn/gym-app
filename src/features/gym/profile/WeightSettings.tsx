import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { SegmentedToggle } from '@/ui'
import { formatTotal, unitToKg, type WeightUnit } from '../weight/weightLogic'
import { setWeightPrefs, useWeightPrefs } from '../weight/weightPrefs'

const UNITS = [
  { value: 'kg', label: 'kg' },
  { value: 'lb', label: 'lb' },
] as const satisfies readonly { value: WeightUnit; label: string }[]

/** kg/lb switch + default bar weight (exercises can pick their own). Values convert; nothing stored changes. */
export const WeightSettings = () => {
  const { t } = useTranslation()
  const prefs = useWeightPrefs()

  const [draft, setDraft] = useState<string | null>(null)

  const setBar = (text: string) => {
    setDraft(text)
    const n = Number(text)
    if (text.trim() !== '' && Number.isFinite(n) && n >= 0) setWeightPrefs({ barKg: unitToKg(n, prefs.unit) })
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <label className="flex items-center gap-1 text-muted">
        {t('settings.weight.bar')}
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          value={draft ?? formatTotal(prefs.barKg, prefs.unit)}
          onChange={(e) => setBar(e.target.value)}
          onBlur={() => setDraft(null)}
          aria-label={t('settings.weight.barAria', { unit: prefs.unit })}
          className="h-8 w-14 [appearance:textfield] rounded-md bg-surface-2 text-center text-fg tabular-nums [&::-webkit-inner-spin-button]:appearance-none"
        />
      </label>
      <SegmentedToggle<WeightUnit> aria-label={t('settings.weight.unit')} options={UNITS} value={prefs.unit} onChange={(unit) => setWeightPrefs({ unit })} />
    </div>
  )
}
