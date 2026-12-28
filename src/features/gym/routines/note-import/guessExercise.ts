import type { LibraryExercise, LibraryExerciseId } from '../../exercise/exerciseLibrary'

/** Shorthand people write in notes, spelled the way the library does. Applied in order. */
const REWRITES: readonly (readonly [RegExp, string])[] = [
  [/\b(?:low|high) bar\b/g, ' '],
  [/\bohp\b/g, 'overhead press'],
  [/\brdls?\b/g, 'romanian deadlift'],
  [/\bcgbp\b/g, 'close grip bench press'],
  [/\bdb\b/g, 'dumbbell'],
  [/\bbb\b/g, 'barbell'],
  [/\b(pull|push|chin|sit)ups?\b/g, '$1 up'],
  [/\bbench\b(?! (?:press|dip))/g, 'bench press'],
  [/\b(?:flyes|flies|flye|flys)\b/g, 'fly'],
  [/\bcalves\b/g, 'calf'],
]

const NOISE = new Set(['standard', 'heavy', 'weighted', 'flat', 'main', 'strict', 'paused', 'light', 'the'])

/** Names too short or ambiguous for word matching. Keys are sorted words. */
const USUAL: Readonly<Partial<Record<string, LibraryExerciseId>>> = {
  row: 'bent-over-row-barbell',
  'barbell row': 'bent-over-row-barbell',
  'overhead press standing': 'overhead-press-barbell',
  'barbell overhead press standing': 'overhead-press-barbell',
  tricep: 'triceps-pushdown-cable',
  bicep: 'bicep-curl-barbell',
  ab: 'crunch',
  core: 'crunch',
}

const singular = (word: string) => (word.length > 2 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word)

const toWords = (name: string): string[] => {
  const plain = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const spelled = REWRITES.reduce((text, [from, to]) => text.replace(from, to), plain)
  const all = spelled.split(/\s+/).map(singular).filter((w) => w !== '' && !NOISE.has(w))
  return [...new Set(all)].sort()
}

/**
 * The exercise that has every word of `name` and the fewest others; on a tie the earlier one in `list`.
 * Null rather than a loose guess: the review screen asks for those.
 */
export const guessExercise = <T extends LibraryExercise,>(name: string, list: readonly T[]): T | null => {
  const wanted = toWords(name)
  if (wanted.length === 0) return null
  let best: { readonly exercise: T; readonly extra: number } | null = null
  for (const exercise of list) {
    const has = new Set(toWords(exercise.name))
    const extra = has.size - wanted.length
    if (wanted.every((w) => has.has(w)) && (best === null || extra < best.extra)) best = { exercise, extra }
  }
  if (best?.extra === 0) return best.exercise
  const usualId = USUAL[wanted.join(' ')]
  return list.find((e) => e.id === usualId) ?? best?.exercise ?? null
}
