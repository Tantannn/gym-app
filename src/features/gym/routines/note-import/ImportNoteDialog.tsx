import { X } from 'lucide-react'
import { useState } from 'react'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { useUid } from '@/features/auth'
import { Button, IconButton } from '@/ui'
import { createRoutine } from '../../data/gymRepo'
import { useCustomExercises } from '../../data/useGymData'
import { EXERCISE_LIBRARY } from '../../exercise/exerciseLibrary'
import { ExercisePicker } from '../../exercise/picker/ExercisePicker'
import { applyPerSideToNew } from '../../weight/weightPrefs'
import { allExercises, changeExercise, draftPlans, hasPicks, toRoutineDays, type DraftExercise, type DraftPlan } from './importDraft'
import { ImportReview } from './ImportReview'
import { parseRoutineNote } from './parseRoutineNote'

type Props = {
  readonly onClose: () => void
  /** The routines exist; open the first one's first day. */
  readonly onImported: (routineId: string, firstDayId: string) => void
}

/** Paste a training note, check what was recognised, create the routines. Mount to open. */
export const ImportNoteDialog = ({ onClose, onImported }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()
  const custom = useCustomExercises()

  const [text, setText] = useState('')
  const [notFound, setNotFound] = useState(false)
  /** Null = still on the paste step. */
  const [plans, setPlans] = useState<readonly DraftPlan[] | null>(null)
  const [picking, setPicking] = useState<DraftExercise | null>(null)

  const creatable = (plans ?? []).filter(hasPicks)
  const picks = allExercises(creatable).flatMap((e) => e.pick ?? [])
  const back = () => (plans ? setPlans(null) : onClose())
  useBackHandler(back)

  const convert = () => {
    const found = draftPlans(parseRoutineNote(text), [...(custom.data ?? []), ...EXERCISE_LIBRARY], t('routines.names.newRoutine'))
    setNotFound(found.length === 0)
    if (found.length > 0) setPlans(found)
  }

  const create = () => {
    applyPerSideToNew(picks.map((p) => p.exerciseId))
    const now = Date.now()
    const created = creatable.map((plan, i) => {
      const days = toRoutineDays(plan)
      // 1 ms apart: routines sort by creation time, and these should keep the note's order.
      const id = createRoutine(uid, plan.name.trim() || t('routines.names.newRoutine'), days, plan.note, new Date(now + i))
      return { id, firstDayId: days[0]?.id }
    })
    onClose()
    const [first] = created
    if (first?.firstDayId !== undefined) onImported(first.id, first.firstDayId)
  }

  return (
    <>
      <dialog
        ref={(el) => {
          if (el && !el.open) el.showModal()
        }}
        onClose={onClose}
        onCancel={(e) => {
          // Escape on the review step goes back like Android's back button, instead of dropping the work.
          if (!plans || e.target !== e.currentTarget) return
          e.preventDefault()
          back()
        }}
        aria-labelledby="import-note-title"
        className="m-auto flex h-[90dvh] w-[min(36rem,100vw-1rem)] flex-col rounded-xl bg-bg p-0 text-fg backdrop:bg-black/50"
      >
        <header className="flex items-center gap-2 border-b border-line p-2">
          <h2 id="import-note-title" className="min-w-0 flex-1 truncate px-2 font-semibold">
            {plans ? t('routines.importNote.reviewTitle') : t('routines.importNote.title')}
          </h2>
          <IconButton tone="muted" onClick={onClose} aria-label={t('common.close')}>
            <X className="size-5" aria-hidden />
          </IconButton>
        </header>

        {plans ? (
          <ImportReview
            plans={plans}
            onRename={(id, name) => setPlans(plans.map((p) => (p.id === id ? { ...p, name } : p)))}
            onPick={setPicking}
            onRemove={(id) => setPlans(changeExercise(plans, id, () => null))}
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
            <label htmlFor="import-note-text" className="text-sm text-muted">
              {t('routines.importNote.hint')}
            </label>
            <textarea
              id="import-note-text"
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                setNotFound(false)
              }}
              placeholder={t('routines.importNote.placeholder')}
              aria-describedby="import-note-error"
              className="min-h-0 flex-1 resize-none rounded-lg bg-surface-2 p-3 outline-none placeholder:text-muted focus:ring-2 focus:ring-accent"
            />
            <p id="import-note-error" role="alert" className="min-h-10 text-sm text-danger">
              {notFound && t('routines.importNote.notFound')}
            </p>
          </div>
        )}

        <footer className="flex gap-2 border-t border-line p-2">
          {plans ? (
            <>
              <Button onClick={back}>{t('routines.importNote.back')}</Button>
              <Button variant="primary" className="flex-1" disabled={creatable.length === 0} onClick={create}>
                {t('routines.importNote.create', { count: Math.max(1, creatable.length) })}
              </Button>
            </>
          ) : (
            <Button variant="primary" className="flex-1" disabled={text.trim() === ''} onClick={convert}>
              {t('routines.importNote.convert')}
            </Button>
          )}
        </footer>
      </dialog>
      {picking && plans && (
        <ExercisePicker
          mode="replace"
          replacing={picking.written}
          onClose={() => setPicking(null)}
          onReplace={(pick) => {
            setPlans(changeExercise(plans, picking.id, (e) => ({ ...e, pick })))
            setPicking(null)
          }}
        />
      )}
    </>
  )
}
