import { Vibrate, Volume2 } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { IconTile, Switch } from '@/ui'
import { setAlertPrefs, useAlertPrefs } from '../alertPrefs'
import { AccessNotice } from './AccessNotice'
import { AlarmSoundPicker } from './AlarmSoundPicker'

/** Rows for a SettingsGroup: how timers alert you. Shown in the app settings and in the workout settings. */
export const AlarmRows = () => {
  const { t } = useTranslation()
  const prefs = useAlertPrefs()

  return (
    <>
      <AccessNotice />
      <Switch
        icon={<IconTile icon={Volume2} tone="success" />}
        label={t('settings.alert.restSound')}
        checked={prefs.restSound}
        onChange={(v) => setAlertPrefs({ restSound: v })}
      />
      <AlarmSoundPicker />
      <Switch
        icon={<IconTile icon={Vibrate} tone="accent" />}
        label={t('settings.alert.restVibrate')}
        checked={prefs.restVibrate}
        onChange={(v) => setAlertPrefs({ restVibrate: v })}
      />
    </>
  )
}
