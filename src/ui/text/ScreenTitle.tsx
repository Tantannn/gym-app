import type { ReactNode } from 'react'

const SIZE = {
  md: 'text-lg font-semibold',
  /** Same as the tabs' PageHeader. */
  lg: 'text-xl font-bold',
} as const

type Props = { readonly children: ReactNode; readonly size?: keyof typeof SIZE }

/** Title in the pinned bar of a full-screen page; fills the bar and cuts off when too long. */
export const ScreenTitle = ({ children, size = 'md' }: Props) => <h2 className={`min-w-0 flex-1 truncate ${SIZE[size]}`}>{children}</h2>
