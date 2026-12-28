import type { ReactNode } from 'react'
import { SyncIndicator } from './SyncIndicator'

type Props = { readonly title: string; readonly actions?: ReactNode }

/** Large title, sync status, then right-aligned icon actions; shared by the three tabs. */
export const PageHeader = ({ title, actions }: Props) => (
  <header className="flex min-h-16 items-center gap-1 pt-2">
    <h1 className="min-w-0 flex-1 truncate text-3xl font-bold">{title}</h1>
    <SyncIndicator />
    {actions}
  </header>
)

