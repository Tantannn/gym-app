import type { ComponentProps } from 'react'

/** The hover is see-through, so it shows on any background, also on a card that changes color itself. */
const TONE = {
  default: 'text-fg hover:bg-fg/10',
  accent: 'text-accent hover:bg-fg/10',
  muted: 'text-muted hover:bg-fg/10',
  /** Quiet until hovered: a delete that repeats on every card. */
  remove: 'text-muted hover:text-danger',
  /** Filled. */
  solid: 'bg-surface-2 text-accent',
  danger: 'bg-surface-2 text-danger',
} as const

const SIZE = { sm: 'size-10', md: 'size-11' } as const

type Props = Omit<ComponentProps<'button'>, 'type' | 'aria-label'> & {
  /** The icon says nothing to a screen reader. */
  readonly 'aria-label': string
  readonly tone?: keyof typeof TONE
  readonly size?: keyof typeof SIZE
}

/** Round button holding one icon. `className` is for layout only. */
export const IconButton = ({ tone = 'default', size = 'md', className = '', ...rest }: Props) => (
  <button
    type="button"
    className={`flex shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-30 ${SIZE[size]} ${TONE[tone]} ${className}`}
    {...rest}
  />
)
