import { CalendarDays, ChevronRight } from 'lucide-react'
import { useLanguage, useTranslation } from '@/core/i18n'
import { monthKey, monthLabel, type MonthKey } from '../../log/monthLogic'

/** Profile entry to the report, opening on the current month. */
export const MonthReportLink = ({ onOpen }: { readonly onOpen: (month: MonthKey) => void }) => {
  const { t } = useTranslation()
  const lang = useLanguage()

  const month = monthKey(new Date())
  return (
    <button
      type="button"
      onClick={() => onOpen(month)}
      className="flex w-full items-center gap-3 rounded-xl bg-surface p-4 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
    >
      <CalendarDays className="size-6 shrink-0 text-accent" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{t('history.report.title')}</span>
        <span className="block text-sm text-muted">{t('history.report.soFar', { month: monthLabel(month, lang) })}</span>
      </span>
      <ChevronRight className="size-5 text-muted" aria-hidden />
    </button>
  )
}
