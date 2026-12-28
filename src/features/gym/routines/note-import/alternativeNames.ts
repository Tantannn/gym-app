/** Words that describe a lift but don't name one: "Close-grip or Incline Bench" shares its "Bench". */
const MODIFIERS = new Set(
  'close wide neutral reverse grip incline decline flat seated standing lying barbell dumbbell cable machine db bb front'.split(' '),
)

const words = (text: string) => text.split(/[\s-]+/).filter(Boolean)
const isModifier = (word: string) => MODIFIERS.has(word.toLowerCase())

/** What is left of `name` after its leading modifiers: "Incline Bench" -> "Bench". */
const baseOf = (name: string): string => {
  const all = words(name)
  const start = all.findIndex((w) => !isModifier(w))
  return start < 0 ? '' : all.slice(start).join(' ')
}

const splitOr = (text: string): string[] => {
  const parts = text.split(/\s+or\s+|\s+hoặc\s+|\s*\/\s*/i).map((p) => p.trim()).filter(Boolean)
  const base = baseOf(parts.at(-1) ?? '')
  return parts.map((p) => (base !== '' && words(p).every(isModifier) ? `${p} ${base}` : p))
}

const splitParens = (text: string): string[] => {
  const found = /^(.*?)\s*\(([^)]*)\)\s*(.*)$/.exec(text)
  if (!found) return splitOr(text)
  const [, before = '', inside = '', after = ''] = found
  const main = `${before} ${after}`.trim()
  const other = /^(?:or|hoặc)\s+(.+)$/i.exec(inside)?.[1]
  if (other !== undefined) return [...splitOr(main), ...splitOr(other)]
  const variants = inside.split(/\s+or\s+|\s+hoặc\s+|\s*\/\s*/i).filter(Boolean)
  return splitOr(main).flatMap((m) => (variants.length > 0 ? variants.map((v) => `${m} (${v})`) : [m]))
}

/** Every exercise a line names: "Curls (Barbell or Dumbbell)", "Leg Press (or Lunges)", "Calves + abs". */
export const alternativeNames = (text: string): string[] => text.split(/\s*\+\s*/).filter(Boolean).flatMap(splitParens)
