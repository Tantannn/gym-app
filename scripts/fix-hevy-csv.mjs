// Rewrites a Hevy CSV export so it matches this app's exercise library and weight conventions.
// Run: node scripts/fix-hevy-csv.mjs <in.csv> <out.csv>
//  - exercise names Hevy spells differently are renamed to the library name;
//  - Smith machine weights are typed per side in Hevy; the app stores the TOTAL (2 x side + 0 bar).
// Exercises the library lacks are left as they are (they import as custom exercises).
import fs from 'node:fs'

const RENAME = {
  'Seated Cable Row - Bar Wide Grip': 'Seated Cable Row - Wide Grip (Cable)',
  'Seated Cable Row - Bar Grip': 'Seated Cable Row (Cable)',
  'Rear Delt Reverse Fly (Machine)': 'Rear Delt Fly (Machine)',
  'Bench Press - Close Grip (Barbell)': 'Close Grip Bench Press (Barbell)',
  'Face Pull': 'Face Pull (Cable)',
  'Straight Leg Deadlift': 'Stiff Leg Deadlift (Barbell)',
  'Front Squat': 'Front Squat (Barbell)',
  'Triceps Rope Pushdown': 'Rope Pushdown (Cable)',
}
const SMITH_BAR_KG = 0

const [input, output] = process.argv.slice(2)
if (!input || !output) {
  console.error('usage: node scripts/fix-hevy-csv.mjs <in.csv> <out.csv>')
  process.exit(1)
}

/** One CSV line -> fields, remembering which were quoted so the output keeps the same shape. */
const parseLine = (line) => {
  const out = []
  const re = /"((?:[^"]|"")*)"(?:,|$)|([^,]*)(?:,|$)/y
  while (re.lastIndex < line.length) {
    const m = re.exec(line)
    out.push(m[1] !== undefined ? { v: m[1].replaceAll('""', '"'), q: true } : { v: m[2], q: false })
  }
  if (line.endsWith(',')) out.push({ v: '', q: false })
  return out
}
const toLine = (fields) => fields.map((f) => (f.q ? `"${f.v.replaceAll('"', '""')}"` : f.v)).join(',')

const [head, ...lines] = fs.readFileSync(input, 'utf8').split(/\r?\n/).filter(Boolean)
const cols = parseLine(head).map((f) => f.v)
const nameAt = cols.indexOf('exercise_title')
const kgAt = cols.indexOf('weight_kg')

let renamed = 0
let smith = 0
const fixed = lines.map((line) => {
  const f = parseLine(line)
  const name = f[nameAt].v
  if (name.includes('Smith') && f[kgAt].v !== '') {
    f[kgAt].v = String(Math.round((Number(f[kgAt].v) * 2 + SMITH_BAR_KG) * 100) / 100)
    smith++
  }
  const to = RENAME[name]
  if (to) {
    f[nameAt].v = to
    renamed++
  }
  return toLine(f)
})

fs.writeFileSync(output, [head, ...fixed].join('\r\n') + '\r\n')
console.log(`${lines.length} rows: ${renamed} renamed, ${smith} Smith weights doubled -> ${output}`)
