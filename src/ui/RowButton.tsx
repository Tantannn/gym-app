import type { ComponentProps } from 'react'

const VARIANT = {
  /** Stands alone on the page. */
  card: 'min-h-14 rounded-xl bg-surface px-4 font-medium',
  /** One row of a list. */
  plain: 'min-h-12 rounded-lg px-3',
  /** Row inside a SettingsGroup, which draws the card. */
  setting: 'min-h-14 px-4 focus-visible:-outline-offset-2',
  danger: 'min-h-12 rounded-lg px-3 text-danger',
} as const

type Props = Omit<ComponentProps<'button'>, 'type' | 'className'> & {
  readonly variant?: keyof typeof VARIANT
}

/** Full-width, left-aligned button: icon + text, or a tappable list row. */
export const RowButton = ({ variant = 'card', ...rest }: Props) => (
  <button
    type="button"
    className={`flex w-full min-w-0 items-center gap-3 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60 ${VARIANT[variant]}`}
    {...rest}
  />
)
