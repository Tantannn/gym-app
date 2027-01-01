import type { ReactNode } from 'react'
import { useHoliday } from './holidayStore'
import { Hat } from './lifter/Hat'

/** Puts the holiday's hat on a round photo; shows it untouched on ordinary days. */
export const HolidayAvatar = ({ children }: { readonly children: ReactNode }) => {
  const holiday = useHoliday()

  if (!holiday) return children
  return (
    <span className="relative mt-5 shrink-0 rounded-full bg-bg ring-2 ring-accent dark:ring-white">
      {children}
      <svg viewBox="-10 -15 20 14" aria-hidden className="absolute -top-8 left-1/2 w-20 -translate-x-1/2 -rotate-12 overflow-visible">
        <Hat holiday={holiday} />
      </svg>
    </span>
  )
}
