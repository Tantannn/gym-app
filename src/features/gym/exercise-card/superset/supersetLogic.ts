import { newId } from '@/core/newId'
import { isWarmup, workingSets, type WorkoutExercise, type WorkoutSet } from '../../types'

/**
 * A superset = neighbouring exercises with the same `supersetId`. Always read from the current order: dragging one
 * away takes it out, dragging it back restores it, and an id left on a single exercise means nothing.
 */
type Linkable = { readonly id: string; readonly supersetId?: string }

type Run = { readonly start: number; readonly end: number }

/** Where the superset around `index` starts and ends (inclusive); null when that exercise is on its own. */
const runAt = (items: readonly Linkable[], index: number): Run | null => {
  const id = items[index]?.supersetId
  if (id === undefined) return null
  let start = index
  let end = index
  while (items[start - 1]?.supersetId === id) start--
  while (items[end + 1]?.supersetId === id) end++
  return start === end ? null : { start, end }
}

/** "A" for the first superset in the list, "B" for the next; null when not in one. */
export const supersetLetter = (items: readonly Linkable[], index: number): string | null => {
  const own = runAt(items, index)
  if (!own) return null
  const before = items.slice(0, own.start).filter((_, i) => runAt(items, i)?.start === i).length
  return String.fromCharCode(65 + (before % 26))
}

/** Joins the exercise (and its superset) with the next one (and its superset). */
export const linkWithNext = <T extends Linkable,>(items: readonly T[], index: number, makeId = newId): T[] => {
  if (index < 0 || index + 1 >= items.length) return [...items]
  const start = runAt(items, index)?.start ?? index
  const end = runAt(items, index + 1)?.end ?? index + 1
  const supersetId = makeId()
  return items.map((item, i) => (i >= start && i <= end ? { ...item, supersetId } : item))
}

export const unlink = <T extends Linkable,>(items: readonly T[], index: number): T[] =>
  items.map((item, i) => {
    if (i !== index) return item
    const copy: { -readonly [K in keyof T]: T[K] } = { ...item }
    // The key goes, not `undefined`: Firestore rejects undefined fields.
    delete copy.supersetId
    return copy
  })

export type SupersetActions = {
  readonly letter: string | null
  /** Null on the last exercise, or when already joined with the next. */
  readonly onLinkNext: (() => void) | null
  readonly onUnlink: (() => void) | null
}

/** What one exercise's menu offers; `commit` gets the new list. */
export const supersetActions = <T extends Linkable,>(
  items: readonly T[],
  index: number,
  commit: (next: T[]) => void,
): SupersetActions => {
  const run = runAt(items, index)
  const isLastOfRun = !run || run.end === index
  return {
    letter: supersetLetter(items, index),
    onLinkNext: isLastOfRun && index + 1 < items.length ? () => commit(linkWithNext(items, index)) : null,
    onUnlink: run ? () => commit(unlink(items, index)) : null,
  }
}

// --- Doing a superset: one set of each exercise, then rest ---

type NextSet = { readonly exercise: WorkoutExercise; readonly set: WorkoutSet; readonly setIndex: number }

const doneWorkingSets = (e: WorkoutExercise): number => workingSets(e.sets).filter((s) => s.isDone).length

const nextOf = (exercise: WorkoutExercise): NextSet | null => {
  const setIndex = exercise.sets.findIndex((s) => !s.isDone)
  const set = exercise.sets[setIndex]
  return set ? { exercise, set, setIndex } : null
}

/**
 * Next set in the exercise's superset: warm-ups first, then whoever has done the fewest working sets, in list order.
 * Null when the exercise is on its own or every set of the superset is done.
 */
export const nextInSuperset = (exercises: readonly WorkoutExercise[], exerciseId: string): NextSet | null => {
  const run = runAt(exercises, exercises.findIndex((e) => e.id === exerciseId))
  if (!run) return null
  const open = exercises.slice(run.start, run.end + 1).flatMap((e) => nextOf(e) ?? [])
  const warmup = open.find((n) => isWarmup(n.set))
  if (warmup) return warmup
  const fewest = Math.min(...open.map((n) => doneWorkingSets(n.exercise)))
  return open.find((n) => doneWorkingSets(n.exercise) === fewest) ?? null
}

/** After ticking `ticked` of `ex`: true when another exercise still owes its set of this round, so no rest yet. */
export const isMidRound = (exercises: readonly WorkoutExercise[], ex: WorkoutExercise, ticked: Pick<WorkoutSet, 'kind'>): boolean => {
  if (isWarmup(ticked)) return false
  const next = nextInSuperset(exercises, ex.id)
  return next !== null && !isWarmup(next.set) && next.exercise.id !== ex.id && doneWorkingSets(next.exercise) < doneWorkingSets(ex)
}
