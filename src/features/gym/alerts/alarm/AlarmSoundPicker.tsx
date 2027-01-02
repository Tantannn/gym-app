import { Music } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { IconTile, SettingBlock, ToggleChip } from '@/ui'
import { ALARM_SOUNDS, type AlarmKind } from '../alertLogic'
import { setAlarmPrefs, useAlertPrefs } from '../alertPrefs'
import { playAlarm } from './playAlarm'

/** Settings row: choosing a sound also plays it. */
export const AlarmSoundPicker = ({ kind }: { readonly kind: AlarmKind }) => {
  const { t } = useTranslation()
  const prefs = useAlertPrefs()[kind]

  return (
    <SettingBlock icon={<IconTile icon={Music} tone="purple" />} label={t('settings.alert.alarmSound')}>
      {(labelId) => (
        <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-2">
          {ALARM_SOUNDS.map((sound) => (
            <ToggleChip
              key={sound}
              role="radio"
              aria-checked={sound === prefs.sound}
              active={sound === prefs.sound}
              disabled={!prefs.soundOn}
              onClick={() => {
                setAlarmPrefs(kind, { sound })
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
