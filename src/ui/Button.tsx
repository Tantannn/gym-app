import type { ButtonHTMLAttributes } from 'react'

const VARIANT = {
  primary: 'bg-accent text-white',
  secondary: 'bg-surface-2 text-accent',
  danger: 'bg-surface-2 text-danger',
} as const

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  readonly variant?: keyof typeof VARIANT
  /** Sends the form it sits in. */
  readonly submit?: boolean
}

/** Text button, 44px tall. `className` is for layout only (width, margin); colors belong in VARIANT. */
export const Button = ({ variant = 'secondary', submit = false, className = '', ...rest }: Props) => (
  <button
    type={submit ? 'submit' : 'button'}
    className={`flex h-11 items-center justify-center gap-2 rounded-lg px-3 font-medium focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60 ${VARIANT[variant]} ${className}`}
    {...rest}
  />
)
