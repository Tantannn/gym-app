import { ClipboardList, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import type { SessionSource } from '../workout/sessionLogic'
import type { GymLocation } from '../types'
import { useRoutines } from '../data/useGymData'
import { NewRoutineSheet } from '../routines/NewRoutineSheet'
import { RoutineList } from '../routines/RoutineList'
import { PageHeader } from './PageHeader'

type Props = {
  /** Day open in the editor panel (ringed in the list). */
  readonly location: GymLocation
  /** Opens a day's details page (or its editor) in the panel. */
  readonly onOpen: (location: GymLocation) => void
  readonly onStart: (source: SessionSource | null) => void
}

const BIG_BUTTON =
  'flex h-14 w-full items-center gap-3 rounded-xl bg-surface px-4 text-left font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent'

/** Workout tab: start empty, then routines. Days and the running workout open in GymPanel. */
export const WorkoutPanel = ({ location, onOpen, onStart }: Props) => {
  const { t } = useTranslation()
  const routines = useRoutines()

  const [creatingRoutine, setCreatingRoutine] = useState(false)

  return (
    <>
      <PageHeader title={t('app.nav.workout')} />
      <div className="space-y-5 pt-2">
        <button type="button" onClick={() => onStart(null)} className={BIG_BUTTON}>
          <Plus className="size-6" aria-hidden />
          {t('app.workoutTab.startEmpty')}
        </button>

        <section aria-labelledby="routines-heading" className="space-y-3">
          <h2 id="routines-heading" className="text-xl font-semibold">
            {t('app.workoutTab.routines')}
          </h2>
          <button type="button" onClick={() => setCreatingRoutine(true)} className={BIG_BUTTON}>
            <ClipboardList className="size-6" aria-hidden />
            {t('app.workoutTab.newRoutine')}
          </button>

          {routines.isPending && <p className="text-muted">{t('common.loading')}</p>}
          {routines.isError && (
            <p role="alert" className="text-danger">
              {t('app.workoutTab.loadError', { message: routines.error.message })}
            </p>
          )}
          {routines.data && (
            <RoutineList
              routines={routines.data}
              selected={location}
              onOpenDay={(routineId, dayId, editing) => onOpen({ routineId, dayId, editing })}
              onStart={onStart}
            />
          )}
        </section>
      </div>
      <NewRoutineSheet
        open={creatingRoutine}
        onClose={() => setCreatingRoutine(false)}
        onCreated={(routineId, dayId) => onOpen({ routineId, dayId, editing: true })}
      />
    </>
  )
}
