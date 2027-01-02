import { ArrowUp, PartyPopper } from 'lucide-react'
import { useRef, useState } from 'react'
import { useUid } from '@/features/auth'
import { useTranslation } from '@/core/i18n'
import { askConfirm, Button, IconButton } from '@/ui'
import { deleteWorkout } from '../../data/gymRepo'
import { useWorkouts } from '../../data/useGymData'
import { prEvents } from '../prLogic'
import { MetricToggle } from '../chart/MetricToggle'
import { WEIGHT_VIEWS, type WeightView } from './weightView'
import { useDragUpToLoadMore } from './useDragUpToLoadMore'
import { WorkoutCard } from './WorkoutCard'

/** Cards rendered at first and added per "Show more": the full list is in memory, only the DOM is capped. */
const PAGE_SIZE = 20

/** Finished workouts, newest first, with full-bleed bands between entries. Used by Home and Profile. */
export const WorkoutFeed = () => {
  const { t } = useTranslation()
  const uid = useUid()
  const workouts = useWorkouts()

  const topRef = useRef<HTMLUListElement>(null)
  const moreRef = useRef<HTMLDivElement>(null)

  const [shown, setShown] = useState(PAGE_SIZE)
  const [view, setView] = useState<WeightView>('total')

  const showMore = () => setShown((n) => n + PAGE_SIZE)
  const confirmDelete = async (id: string, name: string) => {
    const ok = await askConfirm({
      title: t('history.deleteConfirm.title', { name }),
      message: t('history.deleteConfirm.message'),
      confirmLabel: t('history.deleteWorkout'),
      tone: 'danger',
    })
    if (ok) deleteWorkout(uid, id)
  }
  useDragUpToLoadMore(moreRef, (workouts.data?.length ?? 0) > shown, showMore)

  if (workouts.isPending) return <p className="text-muted">{t('common.loading')}</p>
  if (workouts.isError)
    return (
      <p role="alert" className="text-danger">
        {t('history.loadError', { message: workouts.error.message })}
      </p>
    )
  if (workouts.data.length === 0) return <p className="p-6 text-center text-muted">{t('history.feed.empty')}</p>

  const prSetIds = new Set(prEvents(workouts.data).map((e) => e.setId))
  const remaining = workouts.data.length - shown
  const weightViews = WEIGHT_VIEWS.map((v) => ({ value: v, label: t(`history.weightView.${v}`) }))

  return (
    <>
      <div className="pt-4 pb-1">
        <MetricToggle label={t('history.feed.showWeightsAs')} options={weightViews} value={view} onChange={setView} />
      </div>
      <ul ref={topRef} className="-mx-4 divide-y-8 divide-surface">
        {workouts.data.slice(0, shown).map((w) => (
          <li key={w.id} className="px-4">
            <WorkoutCard
              workout={w}
              view={view}
              prSetIds={prSetIds}
              onDelete={() => void confirmDelete(w.id, w.name)}
            />
          </li>
        ))}
      </ul>
      {remaining > 0 && (
        <div ref={moreRef} className="pt-4 pb-6">
          <Button onClick={showMore} className="w-full">
            {t('history.feed.showMore')}
          </Button>
        </div>
      )}
      {shown > PAGE_SIZE && (
        <div className="pointer-events-none sticky bottom-4 flex justify-end">
          <IconButton
            tone="solid"
            aria-label={t('history.feed.backToTop')}
            onClick={() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="pointer-events-auto shadow-lg"
          >
            <ArrowUp className="size-5" aria-hidden />
          </IconButton>
        </div>
      )}
      {remaining <= 0 && (
        <p className="mt-4 flex flex-col items-center gap-1 text-sm text-muted">
          <PartyPopper className="size-8" aria-hidden />
          {t('history.feed.end')}
        </p>
      )}
    </>
  )
}
