/** Shared look of the dense set tables in the Day editor and the active session. */
export const NUM_INPUT =
  'h-10 w-full rounded-lg border border-line bg-transparent text-center tabular-nums outline-none placeholder:text-muted focus:border-accent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
export const SET_BADGE =
  'mx-auto flex size-9 items-center justify-center rounded-lg bg-surface-2 font-semibold tabular-nums'
export const TABLE_HEAD = 'text-center text-xs font-medium tracking-wide text-muted uppercase'
/** Hidden until hover/focus; touch users swipe the row instead. */
export const ROW_REMOVE =
  'flex size-7 items-center justify-center rounded text-muted opacity-0 group-hover:opacity-100 hover:text-danger focus-visible:opacity-100 pointer-coarse:hidden'
export const ADD_SET_BTN =
  'flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-surface-2 font-medium hover:brightness-110 disabled:opacity-50'
/** Room under a row for WeightInput's per-side total caption. */
export const PER_SIDE_ROW_PAD = 'pb-4'
/** Flat on the page background, like a feed: separation comes from spacing, not a card box. */
export const CARD = 'space-y-3 py-2'
/** Pill buttons under the exercise name (rest, per side). */
export const CHIP =
  'flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-surface-2 px-3 text-sm font-medium tabular-nums focus-visible:outline-2 focus-visible:outline-accent'

export const ROW_MOTION = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: 'auto' },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.18 },
} as const
