import { CalendarDays, ChevronRight } from 'lucide-react'
import { monthKey, monthLabel, type MonthKey } from '../../../progress/monthLogic'

/** Profile entry to the report, opening on the current month. */
export const MonthReportLink = ({ onOpen }: { readonly onOpen: (month: MonthKey) => void }) => {
  const month = monthKey(new Date())
  return (
    <button
      type="button"
      onClick={() => onOpen(month)}
      className="flex w-full items-center gap-3 rounded-xl bg-surface p-4 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
    >
      <CalendarDays className="size-6 shrink-0 text-accent" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">Monthly report</span>
        <span className="block text-sm text-muted">{monthLabel(month)} so far</span>
      </span>
      <ChevronRight className="size-5 text-muted" aria-hidden />
    </button>
  )
}
