import { FINISH_REMINDER_HOURS, formatReminderDelay } from '../alerts/alertLogic'
import { setAlertPrefs, useAlertPrefs } from '../alerts/alertPrefs'
import { useEffect, useState } from 'react'
import {
  ensureNotificationPermission,
  nativeAlerts,
  notificationAccess,
  scheduleRestEnd,
  type NotificationAccess,
} from '../alerts/notifications'
import { useTranslation } from '@/core/i18n'
import { Button, IconTile, SegmentedToggle, Switch } from '@/ui'
import { AlarmClock, Vibrate, Volume2 } from 'lucide-react'

const TEST_DELAY_MS = 5_000

/** Re-checked when the app comes back to the front: the user may have changed it in Android settings. */
const useNotificationAccess = () => {
  const [access, setAccess] = useState<NotificationAccess | null>(null)
  useEffect(() => {
    const check = () => void notificationAccess().then(setAccess)
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])
  return [access, setAccess] as const
}

/** Without permission nothing alerts and the workout notification never shows: say so instead of failing silently. */
const AccessNotice = () => {
  const { t } = useTranslation()
  const [access, setAccess] = useNotificationAccess()

  if (access === 'ask')
    return (
      <div className="p-4">
        <Button
          variant="primary"
          onClick={() => void ensureNotificationPermission().then(() => notificationAccess().then(setAccess))}
          className="w-full text-sm"
        >
          {t('settings.alert.allow')}
        </Button>
      </div>
    )
  if (access === 'denied')
    return (
      <p role="alert" className="bg-danger/15 px-4 py-3 text-sm text-danger">
        {t('settings.alert.blocked')}
      </p>
    )
  return null
}

/** Rows for a SettingsGroup: rest-end sound/vibration and the "forgot to finish" reminder. Device-local. */
export const AlertSettings = () => {
  const { t } = useTranslation()
  const prefs = useAlertPrefs()

  const test = async () => {
    await ensureNotificationPermission()
    scheduleRestEnd({ exerciseName: t('settings.alert.testName'), endsAt: Date.now() + TEST_DELAY_MS }, prefs)
  }

  return (
    <>
      <AccessNotice />
      <Switch
        icon={<IconTile icon={Volume2} tone="success" />}
        label={t('settings.alert.restSound')}
        checked={prefs.restSound}
        onChange={(v) => setAlertPrefs({ restSound: v })}
      />
      <Switch
        icon={<IconTile icon={Vibrate} tone="accent" />}
        label={t('settings.alert.restVibrate')}
        checked={prefs.restVibrate}
        onChange={(v) => setAlertPrefs({ restVibrate: v })}
      />
      <div className="flex items-start gap-3 px-4 py-3">
        <IconTile icon={AlarmClock} tone="gold" />
        <div className="min-w-0 flex-1 space-y-2">
          <p id="finish-reminder-label">{t('settings.alert.finishReminder')}</p>
          <SegmentedToggle
            aria-labelledby="finish-reminder-label"
            options={FINISH_REMINDER_HOURS.map((h) => ({ value: h, label: formatReminderDelay(h) }))}
            value={prefs.finishReminderHours}
            onChange={(finishReminderHours) => setAlertPrefs({ finishReminderHours })}
          />
        </div>
      </div>
      <div className="p-4">
        {nativeAlerts ? (
          <Button onClick={() => void test()} className="w-full text-sm">
            {t('settings.alert.test')}
          </Button>
        ) : (
          <p className="text-xs text-muted">{t('settings.alert.webOnly')}</p>
        )}
      </div>
    </>
  )
}
