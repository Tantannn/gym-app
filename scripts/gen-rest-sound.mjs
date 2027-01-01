// Generates the alarm sounds you can pick in settings, synthesized here so there is no licence to track.
// Each goes to res/raw (Android notification channels) and to the web assets (preview, in-app ring).
// Edit SOUNDS, then: node scripts/gen-rest-sound.mjs
// Android fixes a channel's sound when it is created: after changing a sound, bump its channel id (alertLogic.ts).
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const RATE = 44_100
const ATTACK_SEC = 0.004
const RELEASE_SEC = 0.01

// Fundamental plus a quiet octave and an inharmonic partial for a bell-like ring.
const bellTone = (hz, t) => Math.sin(2 * Math.PI * hz * t) + 0.25 * Math.sin(4 * Math.PI * hz * t) + 0.1 * Math.sin(2 * Math.PI * hz * 2.76 * t)
const pureTone = (hz, t) => Math.sin(2 * Math.PI * hz * t)
/** First odd harmonics only: a square wave's buzz without the harsh top end. */
const buzzTone = (hz, t) => pureTone(hz, t) + pureTone(hz * 3, t) / 3 + pureTone(hz * 5, t) / 5

/** Struck: rings out on its own. */
const decay = (sec) => (t) => Math.exp(-t / sec)
/** Held for `sec`, then off. */
const hold = (sec) => (t) => Math.min(1, Math.max(0, (sec - t) / RELEASE_SEC))

// Notes: start time (s), pitch (Hz), loudness.
const SOUNDS = {
  // E6 then A6, like a message tone.
  rest_chime: {
    lengthSec: 0.9,
    tone: bellTone,
    shape: decay(0.18),
    notes: [
      { at: 0, hz: 1318.5, gain: 0.5 },
      { at: 0.14, hz: 1760, gain: 0.55 },
    ],
  },
  alarm_bell: {
    lengthSec: 2,
    tone: bellTone,
    shape: decay(0.45),
    notes: [0, 0.55].map((at) => ({ at, hz: 784, gain: 0.6 })),
  },
  alarm_beep: {
    lengthSec: 1.1,
    tone: pureTone,
    shape: hold(0.16),
    notes: [0, 0.32, 0.64].map((at) => ({ at, hz: 1000, gain: 0.6 })),
  },
  alarm_digital: {
    lengthSec: 1.6,
    tone: buzzTone,
    shape: hold(0.06),
    notes: [0, 0.11, 0.22, 0.33, 0.8, 0.91, 1.02, 1.13].map((at) => ({ at, hz: 2048, gain: 0.5 })),
  },
}

const render = ({ lengthSec, tone, shape, notes }) => {
  const samples = new Float32Array(Math.round(RATE * lengthSec))
  for (const { at, hz, gain } of notes) {
    const start = Math.round(at * RATE)
    for (let i = start; i < samples.length; i++) {
      const t = (i - start) / RATE
      const envelope = Math.min(1, t / ATTACK_SEC) * shape(t)
      samples[i] += gain * envelope * tone(hz, t)
    }
  }
  return samples
}

const toWav = (samples) => {
  const peak = samples.reduce((m, s) => Math.max(m, Math.abs(s)), 0)
  const pcm = Buffer.alloc(samples.length * 2)
  samples.forEach((s, i) => pcm.writeInt16LE(Math.round((s / peak) * 0.8 * 32_767), i * 2))

  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + pcm.length, 4)
  header.write('WAVE', 8)
  header.write('fmt ', 12)
  header.writeUInt32LE(16, 16) // fmt chunk size
  header.writeUInt16LE(1, 20) // PCM
  header.writeUInt16LE(1, 22) // mono
  header.writeUInt32LE(RATE, 24)
  header.writeUInt32LE(RATE * 2, 28) // byte rate
  header.writeUInt16LE(2, 32) // block align
  header.writeUInt16LE(16, 34) // bits per sample
  header.write('data', 36)
  header.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([header, pcm])
}

const root = join(import.meta.dirname, '..')
const OUT_DIRS = [join(root, 'android/app/src/main/res/raw'), join(root, 'src/features/gym/alerts/alarm/assets')]
for (const [name, sound] of Object.entries(SOUNDS)) {
  const wav = toWav(render(sound))
  for (const dir of OUT_DIRS) writeFileSync(join(dir, `${name}.wav`), wav)
  console.log(`wrote ${name}.wav (${Math.round(wav.length / 1024)} KB)`)
}
