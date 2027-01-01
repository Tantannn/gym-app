import { Dumbbell, Ruler } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { IconTile, SegmentedToggle, SettingRow } from '@/ui'
import { totalInputText, unitToKg, type WeightUnit } from './weightLogic'
import { setWeightPrefs, useWeightPrefs } from './weightPrefs'

const UNITS = [
  { value: 'kg', label: 'kg' },
  { value: 'lb', label: 'lb' },
] as const satisfies readonly { value: WeightUnit; label: string }[]

/** Rows for a SettingsGroup: kg/lb and the default bar (exercises can pick their own). Values convert; nothing stored changes. */
export const UnitRows = () => {
  const { t } = useTranslation()
  const prefs = useWeightPrefs()

  const [draft, setDraft] = useState<string | null>(null)

  const setBar = (text: string) => {
    setDraft(text)
    const n = Number(text)
    if (text.trim() !== '' && Number.isFinite(n) && n >= 0) setWeightPrefs({ barKg: unitToKg(n, prefs.unit) })
  }

  return (
    <>
      <SettingRow as="div" icon={<IconTile icon={Ruler} tone="success" />} label={t('settings.weight.unit')}>
        <SegmentedToggle<WeightUnit> aria-label={t('settings.weight.unit')} options={UNITS} value={prefs.unit} onChange={(unit) => setWeightPrefs({ unit })} />
      </SettingRow>
      <SettingRow icon={<IconTile icon={Dumbbell} tone="fire" />} label={t('settings.weight.bar')}>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          value={draft ?? totalInputText(prefs.barKg, prefs.unit)}
          onChange={(e) => setBar(e.target.value)}
          onBlur={() => setDraft(null)}
          aria-label={t('settings.weight.barAria', { unit: prefs.unit })}
          className="h-10 w-16 [appearance:textfield] rounded-md bg-surface-2 text-center text-fg tabular-nums [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="w-5 text-muted">{prefs.unit}</span>
      </SettingRow>
    </>
  )
}
