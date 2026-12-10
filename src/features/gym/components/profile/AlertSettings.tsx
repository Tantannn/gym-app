import { FINISH_REMINDER_HOURS } from '../../alerts/alertLogic'
import { setAlertPrefs, useAlertPrefs } from '../../alerts/alertPrefs'
import { ensureNotificationPermission, nativeAlerts, scheduleRestEnd } from '../../alerts/notifications'

const TEST_DELAY_MS = 5_000

type SwitchProps = { readonly label: string; readonly checked: boolean; readonly onChange: (next: boolean) => void }

const Switch = ({ label, checked, onChange }: SwitchProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex min-h-11 w-full items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-accent"
  >
    <span>{label}</span>
    <span aria-hidden className={`flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${checked ? 'bg-success' : 'bg-surface-2'}`}>
      <span className={`size-6 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </span>
  </button>
)

/** Rest-end sound/vibration and the "forgot to finish" reminder. Device-local. */
export const AlertSettings = () => {
  const prefs = useAlertPrefs()

  const test = async () => {
    await ensureNotificationPermission()
    scheduleRestEnd({ exerciseName: 'Test alert', endsAt: Date.now() + TEST_DELAY_MS }, prefs)
  }

  return (
    <div className="space-y-1">
      <Switch label="Rest timer sound" checked={prefs.restSound} onChange={(v) => setAlertPrefs({ restSound: v })} />
      <Switch label="Rest timer vibration" checked={prefs.restVibrate} onChange={(v) => setAlertPrefs({ restVibrate: v })} />

      <div className="flex min-h-11 items-center justify-between gap-3 pt-2">
        <span id="finish-reminder-label">Remind me to finish a workout after</span>
        <div role="group" aria-labelledby="finish-reminder-label" className="inline-flex shrink-0 rounded-md bg-surface-2 p-0.5">
          {FINISH_REMINDER_HOURS.map((h) => (
            <button
              key={h}
              type="button"
              aria-pressed={prefs.finishReminderHours === h}
              onClick={() => setAlertPrefs({ finishReminderHours: h })}
              className={`h-7 rounded px-2.5 text-xs font-medium ${prefs.finishReminderHours === h ? 'bg-surface text-accent shadow-sm' : 'text-muted'}`}
            >
              {h === 0 ? 'Off' : `${h}h`}
            </button>
          ))}
        </div>
      </div>

      {nativeAlerts ? (
        <button type="button" onClick={() => void test()} className="mt-2 h-11 w-full rounded-lg bg-surface-2 text-sm font-medium text-accent">
          Test rest alert (in 5s, lock the screen)
        </button>
      ) : (
        <p className="pt-2 text-xs text-muted">Alerts with the screen off work in the Android app only.</p>
      )}
    </div>
  )
}
