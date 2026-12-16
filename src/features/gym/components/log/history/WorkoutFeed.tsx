import { PartyPopper } from 'lucide-react'
import { useRef, useState } from 'react'
import { useUid } from '@/features/auth'
import { askConfirm } from '@/ui'
import { deleteWorkout } from '../../../data/gymRepo'
import { useWorkouts } from '../../../data/useGymData'
import { useDragUpToLoadMore } from './useDragUpToLoadMore'
import { WorkoutCard } from './WorkoutCard'

/** Cards rendered at first and added per "Show more": the full list is in memory, only the DOM is capped. */
const PAGE_SIZE = 20

/** Finished workouts, newest first, with full-bleed bands between entries. Used by Home and Profile. */
export const WorkoutFeed = () => {
  const uid = useUid()
  const workouts = useWorkouts()
  const moreRef = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(PAGE_SIZE)
  const showMore = () => setShown((n) => n + PAGE_SIZE)
  useDragUpToLoadMore(moreRef, (workouts.data?.length ?? 0) > shown, showMore)

  if (workouts.isPending) return <p className="text-muted">Loading…</p>
  if (workouts.isError)
    return (
      <p role="alert" className="text-danger">
        Couldn't load workouts: {workouts.error.message}
      </p>
    )
  if (workouts.data.length === 0) return <p className="p-6 text-center text-muted">No finished workouts yet.</p>

  const remaining = workouts.data.length - shown

  return (
    <>
      <ul className="-mx-4 divide-y-8 divide-surface">
        {workouts.data.slice(0, shown).map((w) => (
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
      {remaining > 0 && (
        <div ref={moreRef} className="pb-6 pt-4">
          <button type="button" onClick={showMore} className="h-11 w-full rounded-lg bg-surface-2 font-medium text-accent">
            Show more ({remaining} left)
          </button>
        </div>
      )}
      {remaining <= 0 && (
        <p className="mt-4 flex flex-col items-center gap-1 text-sm text-muted">
          <PartyPopper className="size-8" aria-hidden />
          Nothing else to see.
        </p>
      )}
    </>
  )
}
