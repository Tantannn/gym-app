import type { ComponentProps } from 'react'

const VARIANT = {
  primary: 'bg-accent text-white',
  secondary: 'bg-surface-2 text-accent',
  danger: 'bg-surface-2 text-danger',
  neutral: 'bg-surface-2',
  outline: 'border border-line hover:bg-surface-2',
  /** No background until hovered. */
  ghost: 'text-accent hover:bg-surface-2',
  quiet: 'text-muted hover:bg-surface-2',
} as const

const SIZE = {
  /** Page headers and cards. */
  sm: 'h-9 gap-1.5 rounded-lg px-4 font-semibold',
  md: 'h-10 gap-2 rounded-lg px-3 font-medium',
  lg: 'h-11 gap-1.5 rounded-xl px-4 font-semibold',
  /** The one main action of a page. */
  xl: 'h-13 gap-2 rounded-2xl px-4 text-lg font-semibold',
} as const

type Props = Omit<ComponentProps<'button'>, 'type'> & {
  readonly variant?: keyof typeof VARIANT
  readonly size?: keyof typeof SIZE
  /** Sends the form it sits in. */
  readonly submit?: boolean
}

/** Text button. `className` is for layout only (width, margin); colors belong in VARIANT, height in SIZE. */
export const Button = ({ variant = 'secondary', size = 'md', submit = false, className = '', ...rest }: Props) => (
  <button
    type={submit ? 'submit' : 'button'}
    className={`flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 ${SIZE[size]} ${VARIANT[variant]} ${className}`}
    {...rest}
  />
)
