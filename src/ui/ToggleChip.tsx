import type { ComponentProps } from 'react'
import { Pressable } from './Pressable'

const SHAPE = { box: 'rounded-lg', pill: 'rounded-full' } as const

type Props = Omit<ComponentProps<'button'>, 'type'> & {
  readonly active: boolean
  readonly shape?: keyof typeof SHAPE
}

/** One choice in a row of options, filled when chosen. The caller sets the size and the aria state. */
export const ToggleChip = ({ active, shape = 'box', className = '', ...rest }: Props) => (
  <Pressable
    className={`tabular-nums transition-colors ${SHAPE[shape]} ${active ? 'bg-accent text-white' : 'bg-surface-2 text-fg'} ${className}`}
    {...rest}
  />
)
