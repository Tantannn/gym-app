import { Music } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { IconTile, SettingBlock, ToggleChip } from '@/ui'
import { ALARM_SOUNDS } from '../alertLogic'
import { setAlertPrefs, useAlertPrefs } from '../alertPrefs'
import { playAlarm } from './playAlarm'

/** Settings row: choosing a sound also plays it. */
export const AlarmSoundPicker = () => {
  const { t } = useTranslation()
  const { alarmSound, restSound } = useAlertPrefs()

  return (
    <SettingBlock icon={<IconTile icon={Music} tone="purple" />} label={t('settings.alert.alarmSound')}>
      {(labelId) => (
        <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-2">
          {ALARM_SOUNDS.map((sound) => (
            <ToggleChip
              key={sound}
              role="radio"
              aria-checked={sound === alarmSound}
              active={sound === alarmSound}
              disabled={!restSound}
              onClick={() => {
                setAlertPrefs({ alarmSound: sound })
                playAlarm(sound)
              }}
              className="h-10 text-sm disabled:opacity-40"
            >
              {t(`settings.alert.sounds.${sound}`)}
            </ToggleChip>
          ))}
        </div>
      )}
    </SettingBlock>
  )
}
