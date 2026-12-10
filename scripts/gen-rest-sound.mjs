// Generates the rest-over chime (res/raw/rest_chime.wav): two soft bell notes going up, like a message tone.
// Synthesized here, so there is no licence to track. Edit NOTES, then: node scripts/gen-rest-sound.mjs
// Android fixes a channel's sound when it is created: after changing the sound, bump the rest channel ids.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const RATE = 44_100
const LENGTH_SEC = 0.9
// Start time (s), pitch (Hz), loudness. E6 then A6.
const NOTES = [
  { at: 0, hz: 1318.5, gain: 0.5 },
  { at: 0.14, hz: 1760, gain: 0.55 },
]
const DECAY_SEC = 0.18
const ATTACK_SEC = 0.004

const samples = new Float32Array(Math.round(RATE * LENGTH_SEC))
for (const { at, hz, gain } of NOTES) {
  const start = Math.round(at * RATE)
  for (let i = start; i < samples.length; i++) {
    const t = (i - start) / RATE
    const envelope = Math.min(1, t / ATTACK_SEC) * Math.exp(-t / DECAY_SEC)
    // Fundamental plus a quiet octave and an inharmonic partial for a bell-like ring.
    const tone = Math.sin(2 * Math.PI * hz * t) + 0.25 * Math.sin(4 * Math.PI * hz * t) + 0.1 * Math.sin(2 * Math.PI * hz * 2.76 * t)
    samples[i] += gain * envelope * tone
  }
}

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

const out = join(import.meta.dirname, '..', 'android', 'app', 'src', 'main', 'res', 'raw', 'rest_chime.wav')
writeFileSync(out, Buffer.concat([header, pcm]))
console.log(`wrote ${out}`)
