import { ArrowLeft, Pencil } from 'lucide-react'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { workingSets, type Routine, type RoutineDay } from '../../types'
import { NoteCard } from '../../note/NoteCard'
import { DayExerciseList } from './DayExerciseList'
import { DayTrend } from './DayTrend'

type Props = {
  readonly routine: Routine
  readonly day: RoutineDay
  readonly onBack: () => void
  readonly onEdit: () => void
  readonly onStart: () => void
}

/** What tapping a day opens: start it, see how it went over time, and its exercises; editing is one tap away. */
export const DayDetail = ({ routine, day, onBack, onEdit, onStart }: Props) => {
  const { t } = useTranslation()
  useBackHandler(onBack)

  const setCount = day.exercises.reduce((n, e) => n + workingSets(e.sets).length, 0)

  return (
    <div className="space-y-5 pb-8">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-2 border-b border-line bg-bg px-2 py-1">
        <button
          type="button"
          onClick={onBack}
          aria-label={t('routines.detail.back')}
          className="flex size-11 items-center justify-center rounded-full hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="size-6" aria-hidden />
        </button>
        <p className="min-w-0 flex-1 truncate text-center font-medium">{t('routines.detail.routine')}</p>
        {/* Same size as the back button, so the title stays centred. */}
        <button
          type="button"
          onClick={onEdit}
          aria-label={t('routines.detail.edit')}
          className="flex size-11 items-center justify-center rounded-full text-accent hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Pencil className="size-5" aria-hidden />
        </button>
      </header>

      <div className="space-y-1 pt-1">
        <h1 className="text-3xl font-bold tracking-tight">{day.name}</h1>
        <p className="text-muted">
          {routine.name} · {t('routines.detail.exerciseCount', { count: day.exercises.length })} · {t('routines.detail.setCount', { count: setCount })}
        </p>
      </div>

      {day.note?.trim() && <NoteCard note={day.note.trim()} tone="routine" />}

      <button
        type="button"
        onClick={onStart}
        className="h-14 w-full rounded-2xl bg-accent text-lg font-semibold text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {t('routines.detail.start')}
      </button>

      <DayTrend routineId={routine.id} dayId={day.id} dayName={day.name} />

      <section aria-labelledby="day-exercises-heading" className="space-y-3">
        <h2 id="day-exercises-heading" className="text-xl font-semibold">
          {t('routines.detail.exercises')}
        </h2>
        <DayExerciseList exercises={day.exercises} />
      </section>
    </div>
  )
}
