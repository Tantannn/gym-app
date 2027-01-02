import { useRef, type ReactNode } from 'react'
import { useInView } from '@/core/useInView'
import { SyncIndicator } from './SyncIndicator'

type Props = { readonly title: string; readonly actions?: ReactNode }

/** Pinned bar: title, sync status, then icon actions; shared by the three tabs. Its line shows once content scrolls
    under it. Keep it outside overflow-hidden parents (HolidayHero), or it stops sticking. z-20: above DayCard's z-10 buttons. */
export const PageHeader = ({ title, actions }: Props) => {
  const topRef = useRef<HTMLDivElement>(null)
  const atTop = useInView(topRef)

  return (
    <>
      <div ref={topRef} aria-hidden className="-mb-px h-px" />
      <header
        className={`sticky top-0 z-20 -mx-4 flex min-h-11 items-center gap-1 border-b bg-bg px-4 ${atTop ? 'border-transparent' : 'border-line'}`}
      >
        <h1 className="min-w-0 flex-1 truncate text-xl font-bold">{title}</h1>
        <SyncIndicator />
        {actions}
      </header>
    </>
  )
}

