/** How the history feed shows barbell/dumbbell weights. */
export type WeightView = 'total' | 'perSide'

export const WEIGHT_VIEWS = [
  { value: 'total', label: 'Total' },
  { value: 'perSide', label: 'Per side' },
] as const satisfies readonly { readonly value: WeightView; readonly label: string }[]
