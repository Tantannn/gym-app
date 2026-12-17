import { ArrowUp, PartyPopper } from 'lucide-react'
import { useRef, useState } from 'react'
import { useUid } from '@/features/auth'
import { askConfirm } from '@/ui'
import { deleteWorkout } from '../../../data/gymRepo'
import { useWorkouts } from '../../../data/useGymData'
import { MetricToggle } from '../progress/MetricToggle'
import { WEIGHT_VIEWS, type WeightView } from './weightView'
import { useDragUpToLoadMore } from './useDragUpToLoadMore'
import { WorkoutCard } from './WorkoutCard'

/** Cards rendered at first and added per "Show more": the full list is in memory, only the DOM is capped. */
const PAGE_SIZE = 20

/** Finished workouts, newest first, with full-bleed bands between entries. Used by Home and Profile. */
export const WorkoutFeed = () => {
  const uid = useUid()
  const workouts = useWorkouts()
  const topRef = useRef<HTMLUListElement>(null)
  const moreRef = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(PAGE_SIZE)
  const [view, setView] = useState<WeightView>('total')
  const showMore = () => setShown((n) => n + PAGE_SIZE)
  const confirmDelete = async (id: string, name: string) => {
    const ok = await askConfirm({ title: `Delete "${name}"?`, message: 'It will be removed from your history.', confirmLabel: 'Delete Workout', tone: 'danger' })
    if (ok) deleteWorkout(uid, id)
  }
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
      <div className="pb-3">
        <MetricToggle label="Show weights as" options={WEIGHT_VIEWS} value={view} onChange={setView} />
      </div>
      <ul ref={topRef} className="-mx-4 divide-y-8 divide-surface">
        {workouts.data.slice(0, shown).map((w) => (
          <li key={w.id} className="px-4">
            <WorkoutCard
              workout={w}
              view={view}
              onDelete={() => void confirmDelete(w.id, w.name)}
            />
          </li>
        ))}
      </ul>
      {remaining > 0 && (
        <div ref={moreRef} className="pt-4 pb-6">
          <button type="button" onClick={showMore} className="h-11 w-full rounded-lg bg-surface-2 font-medium text-accent">
            Show more
          </button>
        </div>
      )}
      {shown > PAGE_SIZE && (
        <div className="pointer-events-none sticky bottom-4 flex justify-end">
          <button
            type="button"
            aria-label="Back to top of history"
            onClick={() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-surface-2 text-accent shadow-lg"
          >
            <ArrowUp className="size-5" aria-hidden />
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
