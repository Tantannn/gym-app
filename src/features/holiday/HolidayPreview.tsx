import { Eye } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { IconTile, SettingBlock, ToggleChip } from '@/ui'
import { HOLIDAYS, type Holiday } from './holidayLogic'
import { previewHoliday, useHolidayPreview } from './holidayStore'

const ICON = { christmas: '🎄', newYear: '🎆', lunarNewYear: '🧧', midAutumn: '🥮', halloween: '🎃' } as const satisfies Record<Holiday, string>

/** Settings row to try each holiday now, whatever the date; tapping the chosen one again stops it. */
export const HolidayPreview = () => {
  const { t } = useTranslation()
  const preview = useHolidayPreview()

  return (
    <SettingBlock icon={<IconTile icon={Eye} tone="danger" />} label={t('holiday.preview')}>
      {(labelId) => (
        <>
          <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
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
        </>
      )}
    </SettingBlock>
  )
}
