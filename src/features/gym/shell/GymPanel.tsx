import { useTranslation } from '@/core/i18n'
import { useUid } from '@/features/auth'
import { useActiveSession } from '../workout/activeSessionStore'
import type { SessionSource } from '../workout/sessionLogic'
import type { GymLocation } from '../types'
import { useRoutines, useWorkouts } from '../data/useGymData'
import { DayDetail } from '../routines/day-detail/DayDetail'
import { DayEditor } from '../routines/day-editor/DayEditor'
import { ActiveSessionView } from '../workout/session/ActiveSessionView'

type Props = {
  readonly location: GymLocation
  /** False while the running workout is minimized to the bar above the nav. */
  readonly sessionOpen: boolean
  readonly onMinimize: () => void
  /** Leaves the day's details page. */
  readonly onBackFromDay: () => void
  readonly onEditDay: (location: GymLocation) => void
  /** Editor saved or cancelled: back to the day's details page. */
  readonly onCloseEditor: (location: GymLocation) => void
  readonly onStartDay: (source: SessionSource) => void
  readonly onFinished: (workoutId: string) => void
}

// Full-screen panel over the gym page.
const ASIDE =
  'pt-safe pb-safe fixed inset-0 z-20 overflow-y-auto bg-bg px-4 outline-none print:hidden'

/**
 * Right panel: an opened day wins (you can edit a routine mid-workout), else the running workout.
 * Renders nothing when neither is open (or the workout is minimized).
 */
export const GymPanel = ({
  location,
  sessionOpen,
  onMinimize,
  onBackFromDay,
  onEditDay,
  onCloseEditor,
  onStartDay,
  onFinished,
}: Props) => {
  const { t } = useTranslation()
  const uid = useUid()
  const session = useActiveSession(uid)
  const routines = useRoutines()
  const workouts = useWorkouts()

  const routine = routines.data?.find((r) => r.id === location.routineId)
  const day = routine?.days.find((d) => d.id === location.dayId)

  if (routine && day) {
    const here = { routineId: routine.id, dayId: day.id }
    // key remounts per day/mode so autoFocus moves focus in again. No Escape in the editor: Cancel checks unsaved edits.
    return location.editing ? (
      <aside key={`${day.id}-edit`} role="dialog" aria-label={t('app.panel.editDay', { name: day.name })} tabIndex={-1} autoFocus className={ASIDE}>
        <DayEditor routine={routine} day={day} isNew={false} onClose={() => onCloseEditor(here)} />
      </aside>
    ) : (
      <aside key={day.id} role="dialog" aria-label={day.name} tabIndex={-1} autoFocus className={ASIDE}>
        <DayDetail
          routine={routine}
          day={day}
          onBack={onBackFromDay}
          onEdit={() => onEditDay(here)}
          onStart={() => onStartDay({ routine, day })}
        />
      </aside>
    )
  }

  if (!session || !sessionOpen) return null
  return (
    <aside aria-label={t('app.panel.inProgress')} className={ASIDE}>
      <ActiveSessionView
        session={session}
        history={workouts.data ?? []}
        onMinimize={onMinimize}
        onFinished={onFinished}
      />
    </aside>
  )
}
