import type { ComponentProps } from 'react'

type Props = Omit<ComponentProps<'button'>, 'type'> & {
  /** none = the caller draws its own focus mark. */
  readonly focusRing?: 'outline' | 'none'
}

/**
 * Bare button for shapes used once: a tappable card, tab, chip, drag handle. It only adds the visible focus.
 * Try Button, IconButton, RowButton or PopoverItem first; the same look a third time deserves its own primitive.
 */
export const Pressable = ({ focusRing = 'outline', className = '', ...rest }: Props) => (
  <button
    type="button"
    className={`${focusRing === 'outline' ? 'focus-visible:outline-2 focus-visible:outline-accent' : 'outline-none'} ${className}`}
    {...rest}
  />
)
