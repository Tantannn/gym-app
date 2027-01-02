import { Vibrate, Volume2 } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { IconTile, Switch } from '@/ui'
import type { AlarmKind } from '../alertLogic'
import { setAlarmPrefs, useAlertPrefs } from '../alertPrefs'
import { AlarmSoundPicker } from './AlarmSoundPicker'

/** Settings rows: how the rest timer or the hand-started timer alerts you. Each keeps its own values. */
export const AlarmRows = ({ kind }: { readonly kind: AlarmKind }) => {
  const { t } = useTranslation()
  const prefs = useAlertPrefs()[kind]

  return (
    <>
      <Switch
        icon={<IconTile icon={Volume2} tone="success" />}
        label={t(`settings.alert.soundOn.${kind}`)}
        checked={prefs.soundOn}
        onChange={(v) => setAlarmPrefs(kind, { soundOn: v })}
      />
      <AlarmSoundPicker kind={kind} />
      <Switch
        icon={<IconTile icon={Vibrate} tone="accent" />}
        label={t(`settings.alert.vibrate.${kind}`)}
        checked={prefs.vibrate}
        onChange={(v) => setAlarmPrefs(kind, { vibrate: v })}
      />
    </>
  )
}
