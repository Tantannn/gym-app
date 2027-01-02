import { describe, expect, it } from 'vitest'
import { DEFAULT_ALERT_PREFS } from '../alertLogic'
import { parseAlertPrefs } from '../alertPrefs'

describe('parseAlertPrefs', () => {
  it('gives both timers the values saved when they shared one setting', () => {
    const old = { soundOn: false, sound: 'bell', vibrate: false }
    expect(parseAlertPrefs({ restSound: false, alarmSound: 'bell', restVibrate: false, finishReminderHours: 2 })).toEqual({
      rest: old,
      timer: old,
      finishReminderHours: 2,
    })
  })

  it('keeps the two apart once saved separately', () => {
    const saved = {
      rest: { soundOn: true, sound: 'chime', vibrate: true },
      timer: { soundOn: false, sound: 'digital', vibrate: false },
      finishReminderHours: 0,
    }
    expect(parseAlertPrefs(saved)).toEqual(saved)
  })

  it('falls back to the defaults for missing or damaged values', () => {
    expect(parseAlertPrefs({})).toEqual(DEFAULT_ALERT_PREFS)
    expect(parseAlertPrefs({ timer: { sound: 'gong' }, rest: 5, finishReminderHours: 99 })).toEqual(DEFAULT_ALERT_PREFS)
  })
})
