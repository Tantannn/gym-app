import { FINISH_REMINDER_HOURS, formatReminderDelay } from '../alerts/alertLogic'
import { AccessNotice } from '../alerts/alarm/AccessNotice'
import { AlarmRows } from '../alerts/alarm/AlarmRows'
import { setAlertPrefs, useAlertPrefs } from '../alerts/alertPrefs'
import {
  ensureNotificationPermission,
  nativeAlerts,
  scheduleRestEnd,
} from '../alerts/notifications'
import { useTranslation } from '@/core/i18n'
import { Button, IconTile, SegmentedToggle, SettingBlock } from '@/ui'
import { AlarmClock } from 'lucide-react'

const TEST_DELAY_MS = 5_000

/** Rows for a SettingsGroup: rest timer sound/vibration and the "forgot to finish" reminder. Device-local. */
export const AlertSettings = () => {
  const { t } = useTranslation()
  const prefs = useAlertPrefs()

  const test = async () => {
    await ensureNotificationPermission()
    scheduleRestEnd({ exerciseName: t('settings.alert.testName'), endsAt: Date.now() + TEST_DELAY_MS }, prefs.rest)
  }

  return (
    <>
      <AccessNotice />
      <AlarmRows kind="rest" />
      <SettingBlock icon={<IconTile icon={AlarmClock} tone="gold" />} label={t('settings.alert.finishReminder')}>
        {(labelId) => (
          <SegmentedToggle
            aria-labelledby={labelId}
            options={FINISH_REMINDER_HOURS.map((h) => ({ value: h, label: formatReminderDelay(h) }))}
            value={prefs.finishReminderHours}
            onChange={(finishReminderHours) => setAlertPrefs({ finishReminderHours })}
          />
        )}
      </SettingBlock>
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
