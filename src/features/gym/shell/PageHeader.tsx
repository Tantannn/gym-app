import type { ReactNode } from 'react'
import { SyncIndicator } from './SyncIndicator'

type Props = { readonly title: string; readonly actions?: ReactNode }

/** Pinned bar: large title, sync status, then icon actions; shared by the three tabs. Keep it outside
    overflow-hidden parents (HolidayHero), or it stops sticking. z-20: above DayCard's z-10 buttons. */
export const PageHeader = ({ title, actions }: Props) => (
  <header className="sticky top-0 z-20 -mx-4 flex min-h-14 items-center gap-1 border-b border-line bg-bg px-4">
    <h1 className="min-w-0 flex-1 truncate text-2xl font-bold">{title}</h1>
    <SyncIndicator />
    {actions}
  </header>
)

