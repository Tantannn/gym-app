import type { AlarmSound } from '../alertLogic'
import beep from './assets/alarm_beep.wav'
import bell from './assets/alarm_bell.wav'
import digital from './assets/alarm_digital.wav'
import chime from './assets/rest_chime.wav'

const URLS = { chime, bell, beep, digital } as const satisfies Record<AlarmSound, string>

let player: HTMLAudioElement | null = null

/** Plays in the page: previews, and the timer where no system notification can ring. Cuts off the previous one. */
export const playAlarm = (sound: AlarmSound): void => {
  player?.pause()
  player = new Audio(URLS[sound])
  player.play().catch((err: unknown) => console.error('[alarm sound]', err))
}
