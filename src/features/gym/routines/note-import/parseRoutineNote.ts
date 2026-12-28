import { MAX_DURATION_SEC } from '../../log/trackLogic'
import { MAX_REPS, MAX_REST_SEC, MAX_SETS } from '../../types'
import { alternativeNames } from './alternativeNames'

/** One exercise line. Ranges keep their low end; the full wording survives in the day's text. */
export type NoteExercise = {
  /** More than one for "A or B" and "A + B" lines: each becomes its own exercise. */
  readonly names: readonly string[]
  readonly sets: number
  readonly reps: number | null
  readonly durationSec: number | null
}

export type NoteDay = {
  readonly name: string
  /** The day's lines as written. */
  readonly text: string
  readonly restSec: number | null
  readonly exercises: readonly NoteExercise[]
}

export type NotePlan = {
  /** Empty when the note has no title. */
  readonly name: string
  readonly text: string
  readonly days: readonly NoteDay[]
}

const BULLET = /^\s*(?:[-*•·▪]|\d+[.)])\s+/
const DAY_HEADER = /^(?:day|ngày|buổi)\s*(\d+)(?!\d)\s*[:.-]?\s*(.*)$/i
/** "3x8", "3-5 sets", "1 top set", "top set + 2 back-offs". */
const SCHEME = /^(?:\d+(?:-\d+)?\s*(?:x\s*\d|(?:[a-z]+\s+){0,3}(?:sets?|hiệp)(?![a-z]))|top\b.*back-?offs?)/i
const INLINE_SCHEME = /^(.+?)[\s-]+(\d+(?:-\d+)?\s*(?:x\s*\d|(?:sets?|hiệp)(?![a-z])).*)$/i
/** "80kg 3x5": loads aren't imported, and their number must not be read as the set count. */
const LOAD = /\d+(?:[.,]\d+)?(?:-\d+(?:[.,]\d+)?)?\s*(?:kgs?|lbs?)(?![a-z])/gi
const LABEL = /^(?:goal|setup|notes?|rest|tips?|warm-?\s?up|schedule|mục tiêu|ghi chú|nghỉ)\b/i
const TIMED = /^\d+(?:-\d+)?\s*(?:min|minutes?|phút|sec|seconds?|giây|s)(?![a-z])/i

/** One spelling for dashes, times signs and ranges, so the patterns stay readable. */
const normalize = (line: string): string =>
  line
    .replace(/[*_#]{2,}|^#+\s*/g, '')
    .replace(/[–—−]/g, '-')
    .replace(/×/g, 'x')
    .replace(/(\d)\s*(?:to|-|đến)\s*(\d)/gi, '$1-$2')
    .trim()

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max)

const firstNumber = (text: string, ...patterns: readonly RegExp[]): number | null => {
  for (const pattern of patterns) {
    const found = pattern.exec(text)?.[1]
    if (found !== undefined) return Number(found)
  }
  return null
}

const parseSets = (scheme: string): number => {
  const backOffs = firstNumber(scheme, /^top\b.*?(\d+)\s*back-?offs?/i)
  const sets = backOffs === null ? firstNumber(scheme, /^(\d+)/) : backOffs + 1
  return clamp(sets ?? 1, 1, MAX_SETS)
}

const parseAmount = (scheme: string): Pick<NoteExercise, 'reps' | 'durationSec'> => {
  const timed = /(?:x|of)\s*(\d+)(?:-\d+)?\s*(s|secs?|seconds?|giây|mins?|minutes?|phút)(?![a-z])/i.exec(scheme)
  if (timed) {
    const sec = Number(timed[1]) * (/^(?:m|p)/i.test(timed[2] ?? '') ? 60 : 1)
    return { reps: null, durationSec: Math.min(sec, MAX_DURATION_SEC) }
  }
  const reps = firstNumber(scheme, /x\s*(\d+)/i, /(?:sets?|hiệp) (?:of )?(\d+)/i, /(\d+)(?:-\d+)?\s*(?:reps?|lần)/i, /\((\d+)-\d+\)/)
  return { reps: reps === null ? null : Math.min(reps, MAX_REPS), durationSec: null }
}

const splitLine = (line: string): { readonly name: string; readonly scheme: string } => {
  const colon = line.indexOf(':')
  if (colon >= 0) return { name: line.slice(0, colon).trim(), scheme: line.slice(colon + 1).trim() }
  const inline = INLINE_SCHEME.exec(line)
  return inline ? { name: inline[1] ?? '', scheme: inline[2] ?? '' } : { name: line, scheme: '' }
}

/** Null = a remark. A bulleted line is an exercise unless it is labelled or timed (cardio); a plain line needs sets. */
const parseExercise = (raw: string): NoteExercise | null => {
  const line = normalize(raw.replace(BULLET, '')).replace(LOAD, ' ').trim()
  const { name, scheme } = splitLine(line)
  if (name === '' || LABEL.test(name) || TIMED.test(scheme)) return null
  if (!SCHEME.test(scheme) && !BULLET.test(raw)) return null
  return { names: alternativeNames(name), sets: parseSets(scheme), ...parseAmount(scheme) }
}

/** "Rest 3 to 5 minutes" -> 180, "Rest exactly 90 seconds" -> 90. */
const parseRest = (text: string): number | null => {
  const found = /\b(?:rest|nghỉ)\s+(?:[a-z]+\s+)?(\d+)(?:-\d+)?\s*(s|secs?|seconds?|giây|mins?|minutes?|phút)(?![a-z])/i.exec(normalize(text))
  if (!found) return null
  return Math.min(Number(found[1]) * (/^(?:m|p)/i.test(found[2] ?? '') ? 60 : 1), MAX_REST_SEC)
}

type RawDay = { readonly name: string; readonly number: number; readonly lines: string[] }
type RawPlan = { readonly intro: string[]; readonly days: RawDay[] }

/** A day number that doesn't go up starts another plan; a "2 gym days:" line just above it is that plan's title. */
const groupLines = (lines: readonly string[]): RawPlan[] => {
  let plan: RawPlan = { intro: [], days: [] }
  const plans = [plan]
  for (const line of lines) {
    const text = normalize(line.replace(BULLET, ''))
    const header = DAY_HEADER.exec(text)
    const last = plan.days.at(-1)
    if (!header) {
      ;(last?.lines ?? plan.intro).push(line)
      continue
    }
    const number = Number(header[1])
    if (last && number <= last.number) {
      const above = last.lines.at(-1)
      const title = above?.endsWith(':') && !parseExercise(above) ? last.lines.pop() : undefined
      plan = { intro: title === undefined ? [] : [title], days: [] }
      plans.push(plan)
    }
    const name = (header[2] ?? '').replace(/:$/, '').trim()
    plan.days.push({ name: name || text.replace(/:$/, ''), number, lines: [] })
  }
  return plans
}

const toDay = ({ name, lines }: RawDay): NoteDay => {
  const text = lines.join('\n')
  return { name, text, restSec: parseRest(text), exercises: lines.flatMap((l) => parseExercise(l) ?? []) }
}

const toPlan = ({ intro, days }: RawPlan): NotePlan => {
  // No "Day N" at all: the whole note is one day, under its first line when that isn't an exercise.
  const [first = '', ...rest] = intro
  const hasTitle = first !== '' && !parseExercise(first)
  const name = hasTitle ? normalize(first).replace(/:$/, '') : ''
  const body = hasTitle ? rest : intro
  const all = days.length > 0 ? days : [{ name, number: 1, lines: body }]
  return {
    name,
    text: days.length > 0 ? body.join('\n') : '',
    days: all.map(toDay).filter((d) => d.exercises.length > 0),
  }
}

/** Plans found in a pasted training note; empty when no exercise was recognised. */
export const parseRoutineNote = (note: string): NotePlan[] => {
  const lines = note.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  return groupLines(lines).map(toPlan).filter((p) => p.days.length > 0)
}
