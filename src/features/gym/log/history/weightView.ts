/** How the history feed shows barbell/dumbbell weights. */
export type WeightView = 'total' | 'perSide'

/** Labels are `history.weightView.<value>`. */
export const WEIGHT_VIEWS = ['total', 'perSide'] as const satisfies readonly WeightView[]
