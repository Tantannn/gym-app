import { TrendingUp, TriangleAlert } from 'lucide-react'
import { useTranslation } from '@/core/i18n'

/** One line of information under the setting chips; at most one shows. */
export type ExerciseNoteData =
  | { readonly kind: 'bump'; readonly label: string; readonly onApply: () => void }
  | { readonly kind: 'stalled'; readonly sessions: number }

const LINE = 'flex min-h-9 items-center gap-2 rounded-lg px-3 text-sm'

export const ExerciseNote = ({ note }: { readonly note: ExerciseNoteData }) => {
  const { t } = useTranslation()

  switch (note.kind) {
    case 'bump':
      return (
        <p className={`${LINE} bg-success/10 text-success`}>
          <TrendingUp className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{t('exerciseCard.note.bump', { label: note.label })}</span>
          <button type="button" onClick={note.onApply} className="h-8 shrink-0 rounded-md px-2 font-semibold hover:bg-success/15">
            {t('exerciseCard.note.apply')}
          </button>
        </p>
      )
    case 'stalled':
      return (
        <p className={`${LINE} bg-gold/10 text-gold`}>
          <TriangleAlert className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{t('exerciseCard.note.stalled', { count: note.sessions })}</span>
        </p>
      )
  }
}
