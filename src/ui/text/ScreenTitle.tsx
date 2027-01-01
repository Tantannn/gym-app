import type { ReactNode } from 'react'

/** Title in the pinned bar of a full-screen page; fills the bar and cuts off when too long. */
export const ScreenTitle = ({ children }: { readonly children: ReactNode }) => (
  <h2 className="min-w-0 flex-1 truncate text-lg font-semibold">{children}</h2>
)
