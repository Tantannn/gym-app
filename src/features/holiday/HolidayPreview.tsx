import { Eye } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { IconTile, ToggleChip } from '@/ui'
import { HOLIDAYS, type Holiday } from './holidayLogic'
import { previewHoliday, useHolidayPreview } from './holidayStore'

const ICON = { christmas: '🎄', newYear: '🎆', lunarNewYear: '🧧', midAutumn: '🥮', halloween: '🎃' } as const satisfies Record<Holiday, string>

/** Settings row to try each holiday now, whatever the date; tapping the chosen one again stops it. */
export const HolidayPreview = () => {
  const { t } = useTranslation()
  const preview = useHolidayPreview()

  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <IconTile icon={Eye} tone="danger" />
      <div className="min-w-0 flex-1 space-y-2">
        <p id="holiday-preview-label">{t('holiday.preview')}</p>
        <div role="group" aria-labelledby="holiday-preview-label" className="flex flex-wrap gap-2">
          {HOLIDAYS.map((h) => (
            <ToggleChip
              key={h}
              active={h === preview}
              aria-pressed={h === preview}
              aria-label={t(`holiday.name.${h}`)}
              onClick={() => previewHoliday(h === preview ? null : h)}
              className="size-11 text-xl"
            >
              {ICON[h]}
            </ToggleChip>
          ))}
        </div>
        <p className="text-xs text-muted">{preview ? t('holiday.previewOn', { name: t(`holiday.name.${preview}`) }) : t('holiday.previewHint')}</p>
      </div>
    </div>
  )
}
