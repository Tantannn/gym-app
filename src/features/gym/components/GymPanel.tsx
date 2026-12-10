import { useUid } from '@/features/auth'
import { useActiveSession } from '../session/activeSessionStore'
import type { GymLocation } from '../types'
import { useRoutines, useWorkouts } from '../data/useGymData'
import { DayEditor } from './routines/DayEditor'
import { ActiveSessionView } from './session/ActiveSessionView'

type Props = {
  readonly location: GymLocation
  /** False while the running workout is minimized to the bar above the nav. */
  readonly sessionOpen: boolean
  readonly onMinimize: () => void
  /** Clears the location (closes the day editor). */
  readonly onCloseDay: () => void
  readonly onFinished: (workoutId: string) => void
}

// Full-screen panel over the gym page.
const ASIDE =
  'pt-safe pb-safe fixed inset-0 z-20 overflow-y-auto bg-bg px-4 outline-none print:hidden'

/**
 * Right panel: an opened day wins (you can edit a routine mid-workout), else the running workout.
 * Renders nothing when neither is open (or the workout is minimized).
 */
export const GymPanel = ({ location, sessionOpen, onMinimize, onCloseDay, onFinished }: Props) => {
  const uid = useUid()
  const session = useActiveSession(uid)
  const routines = useRoutines()
  const workouts = useWorkouts()

  const routine = routines.data?.find((r) => r.id === location.routineId)
  const day = routine?.days.find((d) => d.id === location.dayId)

  if (routine && day) {
    return (
      // key remounts per day so autoFocus moves focus in again; Escape closes while focus is inside.
      <aside
        key={day.id}
        role="dialog"
        aria-label={`Edit ${day.name}`}
        tabIndex={-1}
        autoFocus
        onKeyDown={(e) => e.key === 'Escape' && onCloseDay()}
        className={ASIDE}
      >
        <DayEditor key={day.id} routine={routine} day={day} onClose={onCloseDay} />
      </aside>
    )
  }

  if (!session || !sessionOpen) return null
  return (
    <aside aria-label="Workout in progress" className={ASIDE}>
      <ActiveSessionView
        session={session}
        history={workouts.data ?? []}
        onMinimize={onMinimize}
        onFinished={onFinished}
      />
    </aside>
  )
}
