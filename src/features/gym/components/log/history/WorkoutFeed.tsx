import { useUid } from '@/features/auth'
import { askConfirm } from '@/ui'
import { deleteWorkout } from '../../../data/gymRepo'
import { useWorkouts } from '../../../data/useGymData'
import { WorkoutCard } from './WorkoutCard'

/** Finished workouts, newest first, with full-bleed bands between entries. Used by Home and Profile. */
export const WorkoutFeed = () => {
  const uid = useUid()
  const workouts = useWorkouts()

  if (workouts.isPending) return <p className="text-muted">Loading…</p>
  if (workouts.isError)
    return (
      <p role="alert" className="text-danger">
        Couldn't load workouts: {workouts.error.message}
      </p>
    )
  if (workouts.data.length === 0) return <p className="p-6 text-center text-muted">No finished workouts yet.</p>

  return (
    <ul className="-mx-4 divide-y-8 divide-surface">
      {workouts.data.map((w) => (
        <li key={w.id} className="px-4">
          <WorkoutCard
            workout={w}
            onDelete={async () => {
              const ok = await askConfirm({ title: `Delete "${w.name}"?`, message: 'It will be removed from your history.', confirmLabel: 'Delete Workout', tone: 'danger' })
              if (ok) deleteWorkout(uid, w.id)
            }}
          />
        </li>
      ))}
    </ul>
  )
}
