import { X } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { IconButton, RowButton } from '@/ui'
import { formatDuration } from '../../log/trackLogic'
import { allExercises, type DraftExercise, type DraftPlan } from './importDraft'

type Props = {
  readonly plans: readonly DraftPlan[]
  readonly onRename: (planId: string, name: string) => void
  readonly onPick: (exercise: DraftExercise) => void
  readonly onRemove: (exerciseId: string) => void
}

const target = ({ sets, reps, durationSec }: DraftExercise): string =>
  `${sets} × ${durationSec === null ? (reps ?? '—') : formatDuration(durationSec)}`

/** What the note became. Tap an exercise to swap it; ones without a match are left out unless picked. */
export const ImportReview = ({ plans, onRename, onPick, onRemove }: Props) => {
  const { t } = useTranslation()

  const missing = allExercises(plans).filter((e) => e.pick === null).length

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-3">
      <p className={`text-sm ${missing > 0 ? 'text-danger' : 'text-muted'}`}>
        {missing > 0 ? t('routines.importNote.missing', { count: missing }) : t('routines.importNote.reviewHint')}
      </p>
      {plans.map((plan) => (
        <section key={plan.id} className="space-y-4">
          <input
            value={plan.name}
            onChange={(e) => onRename(plan.id, e.target.value)}
            aria-label={t('routines.group.routineName')}
            className="h-11 w-full rounded-lg bg-surface-2 px-3 font-semibold outline-none focus:ring-2 focus:ring-accent"
          />
          {plan.days.map((day) => (
            <div key={day.id} className="space-y-1">
              <h3 className="px-1 font-medium">{day.name}</h3>
              <ul>
                {day.exercises.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 py-1">
                    <RowButton variant="plain" onClick={() => onPick(e)}>
                      <span className="min-w-0 flex-1">
                        <span className={`block ${e.pick ? '' : 'text-danger'}`}>
                          {e.pick?.name ?? t('routines.importNote.pickExercise')}
                        </span>
                        <span className="block text-xs text-muted">{e.written}</span>
                      </span>
                      <span className="text-sm text-muted tabular-nums">{target(e)}</span>
                    </RowButton>
                    <IconButton tone="remove" onClick={() => onRemove(e.id)} aria-label={t('routines.importNote.remove', { name: e.pick?.name ?? e.written })}>
                      <X className="size-5" aria-hidden />
                    </IconButton>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
