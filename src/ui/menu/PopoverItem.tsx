import type { ButtonHTMLAttributes } from 'react'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> & { readonly danger?: boolean }

/** One action row (icon + text) in a small popover. For keyboard-arrow menus use MenuItem in a PopupMenu. */
export const PopoverItem = ({ danger = false, ...rest }: Props) => (
  <button
    type="button"
    className={`flex h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-surface-2 disabled:opacity-40 ${danger ? 'text-danger' : ''}`}
    {...rest}
  />
)
