import { isWarmup, type WorkoutSet } from '../../types'

/** A working set above this multiple of last time's heaviest set is probably a typo (225 for 22.5). */
export const IMPLAUSIBLE_RATIO = 1.5
/** Small loads jump by large ratios legitimately (5 -> 10 kg); only flag a jump bigger than this too. */
export const IMPLAUSIBLE_MIN_JUMP_KG = 10

/** Heaviest working set of the last performance, or null with no weighted history. */
const topWeightKg = (lastSets: readonly WorkoutSet[]): number | null => {
  const weights = lastSets.filter((s) => !isWarmup(s) && s.weightKg !== null).map((s) => s.weightKg as number)
  return weights.length > 0 ? Math.max(...weights) : null
}

/** Weight far above your last top set for this exercise. No history, no warm-ups, no verdict. */
export const isImplausibleJump = (set: WorkoutSet, lastSets: readonly WorkoutSet[] | null): boolean => {
  if (!lastSets || isWarmup(set) || set.weightKg === null) return false
  const top = topWeightKg(lastSets)
  if (top === null || top <= 0) return false
  return set.weightKg > top * IMPLAUSIBLE_RATIO && set.weightKg - top > IMPLAUSIBLE_MIN_JUMP_KG
}
