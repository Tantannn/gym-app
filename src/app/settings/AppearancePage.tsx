import { Moon, PartyPopper } from 'lucide-react'
import { useTheme } from '@/app/useTheme'
import { useTranslation } from '@/core/i18n'
import { HolidayPreview, setHolidayThemes, useHolidayThemesOn } from '@/features/holiday'
import { IconTile, SettingsGroup, SettingsScreen, Switch } from '@/ui'

/** Dark mode and holiday themes. */
export const AppearancePage = ({ onClose }: { readonly onClose: () => void }) => {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const holidayThemesOn = useHolidayThemesOn()

  return (
    <SettingsScreen title={t('settings.appearance')} onClose={onClose}>
      <SettingsGroup title={t('settings.appearance')}>
        <Switch icon={<IconTile icon={Moon} tone="purple" />} label={t('app.darkMode')} checked={theme === 'dark'} onChange={toggle} />
        <Switch
          icon={<IconTile icon={PartyPopper} tone="fire" />}
          label={t('holiday.themes')}
          checked={holidayThemesOn}
          onChange={setHolidayThemes}
        />
        <HolidayPreview />
      </SettingsGroup>
    </SettingsScreen>
  )
}
