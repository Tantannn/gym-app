import { ClipboardList, Compass, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { RowButton } from '@/ui'
import type { SessionSource } from '../../workout/sessionLogic'
import type { GymLocation } from '../../types'
import { useRoutines } from '../../data/useGymData'
import { ExplorePrograms } from '../../routines/explore/ExplorePrograms'
import { NewRoutineSheet } from '../../routines/new-routine/NewRoutineSheet'
import { RoutineList } from '../../routines/RoutineList'
import { PageHeader } from '../PageHeader'

type Props = {
  /** Day open in the editor panel (ringed in the list). */
  readonly location: GymLocation
  /** Opens a day's details page (or its editor) in the panel. */
  readonly onOpen: (location: GymLocation) => void
  readonly onStart: (source: SessionSource | null) => void
}

/** Workout tab: start empty, make a routine or explore programs, then the routines. Days and the running workout open in GymPanel. */
export const WorkoutPanel = ({ location, onOpen, onStart }: Props) => {
  const { t } = useTranslation()
  const routines = useRoutines()

  const [creatingRoutine, setCreatingRoutine] = useState(false)
  const [exploring, setExploring] = useState(false)

  return (
    <>
      <PageHeader title={t('app.nav.workout')} />
      <div className="space-y-3 pt-4">
        <div className="grid grid-cols-2 gap-3">
          <RowButton onClick={() => onStart(null)}>
            <Plus className="size-6 shrink-0 text-accent" aria-hidden />
            {t('app.workoutTab.startEmpty')}
          </RowButton>
          <RowButton onClick={() => setCreatingRoutine(true)}>
            <ClipboardList className="size-6 shrink-0 text-accent" aria-hidden />
            {t('app.workoutTab.newRoutine')}
          </RowButton>
          <div className="col-span-2">
            <RowButton onClick={() => setExploring(true)}>
              <Compass className="size-6 shrink-0 text-accent" aria-hidden />
              {t('routines.explore.title')}
            </RowButton>
          </div>
        </div>

        <section aria-labelledby="routines-heading" className="space-y-1">
          <h2 id="routines-heading" className="text-xl font-semibold">
            {t('app.workoutTab.routines')}
          </h2>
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
      {exploring && (
        <ExplorePrograms onClose={() => setExploring(false)} onAdded={(routineId, dayId) => onOpen({ routineId, dayId })} />
      )}
    </>
  )
}
