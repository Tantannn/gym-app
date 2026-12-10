import { newId } from '@/core/newId'
import { ChevronDown, Plus } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { prSetFor } from '../../progress/prLogic'
import { useState } from 'react'
import { useUid } from '@/features/auth'
import { askConfirm } from '@/ui'
import { setActiveSession } from '../../session/activeSessionStore'
import { saveWorkout } from '../../data/gymRepo'
import {
  addExercises,
  addSet,
  adjustRest,
  countUndoneSets,
  finishSession,
  formatDuration,
  lastPerformance,
  removeExercise,
  removeSet,
  sessionStats,
  reorderSessionExercises,
  replaceSessionExercise,
  setRestSec,
  startRest,
  updateSet,
  type Rest,
} from '../../session/sessionLogic'
import type { ActiveSession, Workout, WorkoutExercise, WorkoutSet } from '../../types'
import { moveItem } from '../../routines/routineLogic'
import { useRoutines } from '../../data/useGymData'
import { useTick } from '@/core/useTick'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { formatMetric } from '../progress/formatMetric'
import { SortableList } from '../exercise-card/SortableList'
import { ExercisePicker } from '../picker/ExercisePicker'
import { ExerciseCard } from './ExerciseCard'
import { routineSaveOffer } from './offerRoutineSave'
import { PrToast, type PrNotice } from './PrToast'
import { RestBar } from './RestBar'
import { getAlertPrefs } from '../../alerts/alertPrefs'
import { clearRestEnd, scheduleRestEnd } from '../../alerts/notifications'
import { BodyMap } from '../media/BodyMap'
import { useCombinedMedia } from '../media/useWorkoutMuscles'

type Picking = { readonly kind: 'add' } | { readonly kind: 'replace'; readonly exercise: WorkoutExercise }

type Props = {
  readonly session: ActiveSession
  readonly history: readonly Workout[]
  readonly onMinimize: () => void
  /** Called with the saved workout's id, so the caller can show that day. */
  readonly onFinished: (workoutId: string) => void
}

export const ActiveSessionView = ({ session, history, onMinimize, onFinished }: Props) => {
  const uid = useUid()
  const now = useTick()
  const routines = useRoutines()
  const { unit } = useWeightPrefs()
  const [rest, setRest] = useState<Rest | null>(null)
  const [picking, setPicking] = useState<Picking | null>(null)
  const [pr, setPr] = useState<PrNotice | null>(null)

  const elapsedSec = Math.max(0, Math.floor((now - new Date(session.startedAt).getTime()) / 1000))
  const stats = sessionStats(session)
  const muscles = useCombinedMedia(session.exercises)
  const update = (next: ActiveSession) => setActiveSession(uid, next)

  const prFor = (ex: WorkoutExercise) => prSetFor(history, ex)

  // The Android alarm follows the bar: start/adjust reschedule it, skip/close removes it.
  const changeRest = (next: Rest | null) => {
    setRest(next)
    if (next) scheduleRestEnd(next, getAlertPrefs())
    else clearRestEnd()
  }

  const changeSet = (ex: WorkoutExercise, setId: string, patch: Partial<Omit<WorkoutSet, 'id'>>) => {
    const next = updateSet(session, ex.id, setId, patch)
    update(next)
    if (!patch.isDone) return
    if (ex.restSec > 0) changeRest(startRest(ex.name, ex.restSec))
    // Celebrate only when this tick is what made the set the record.
    const after = next.exercises.find((e) => e.id === ex.id)
    const record = after && prFor(after)
    if (record?.setId === setId && prFor(ex)?.setId !== setId)
      setPr({ key: newId(), exerciseId: ex.exerciseId, name: ex.name, value: record.value })
  }

  // Finish always asks first. Then, maybe, the routine offer: its answer never cancels the finish.
  const finish = async () => {
    const workout = finishSession(session)
    if (workout.exercises.length === 0) {
      const ok = await askConfirm({ title: 'No sets ticked', message: 'Nothing goes to history. Discard this workout?', confirmLabel: 'Discard Workout', tone: 'danger' })
      if (!ok) return
    } else {
      const undone = countUndoneSets(session)
      const ok = await askConfirm({
        title: 'Finish workout?',
        message:
          undone > 0
            ? `${undone} set${undone === 1 ? ' is' : 's are'} not ticked and won't be saved.`
            : 'Are you sure? It will be saved to your history.',
        confirmLabel: 'Finish Workout',
        cancelLabel: 'Keep Training',
      })
      if (!ok) return
      const offer = routineSaveOffer(uid, session, routines.data ?? [])
      if (offer && (await askConfirm({ title: offer.title, message: offer.question, confirmLabel: offer.confirmLabel, cancelLabel: 'Not Now' })))
        offer.apply()
    }
    clearRestEnd()
    setActiveSession(uid, null)
    if (workout.exercises.length === 0) return
    saveWorkout(uid, workout)
    onFinished(workout.id)
  }

  const discard = async () => {
    if (await askConfirm({ title: 'Discard workout?', message: 'Nothing will be saved.', confirmLabel: 'Discard Workout', tone: 'danger' })) {
      clearRestEnd()
      setActiveSession(uid, null)
    }
  }

  return (
    <div className="flex min-h-full flex-col">
      <AnimatePresence>{pr && <PrToast key={pr.key} notice={pr} onDone={() => setPr(null)} />}</AnimatePresence>
      <div className="sticky top-0 z-10 -mx-4 border-b border-line bg-bg px-4">
        <header className="flex items-center gap-2 py-2">
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize workout"
            className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-surface-2"
          >
            <ChevronDown className="size-6" aria-hidden />
          </button>
          <input
            value={session.name}
            onChange={(e) => update({ ...session, name: e.target.value })}
            aria-label="Workout name"
            className="min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none"
          />
          <button type="button" onClick={() => void finish()} className="h-10 rounded-lg bg-accent px-4 font-semibold text-white">
            Finish
          </button>
        </header>
      </div>

      <dl className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2 border-b border-line py-3">
        <div>
          <dt className="text-sm text-muted">Duration</dt>
          <dd className="text-lg text-accent tabular-nums" aria-label="Elapsed time">
            {formatDuration(elapsedSec)}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Volume</dt>
          <dd className="text-lg tabular-nums">{formatMetric('weight', stats.volumeKg, unit)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Sets</dt>
          <dd className="text-lg tabular-nums">{stats.doneSets}</dd>
        </div>
        <div>
          <dt className="sr-only">Muscles</dt>
          <dd>
            <BodyMap media={muscles} size="sm" />
          </dd>
        </div>
      </dl>

      {/* Extra bottom room while the rest bar covers the end of the list. */}
      <div className={`flex-1 space-y-3 py-3 ${rest ? 'pb-28' : ''}`}>
        {session.exercises.length === 0 && <p className="p-4 text-center text-muted">Add an exercise to begin.</p>}
        <SortableList
          items={session.exercises}
          label="Workout exercises"
          onReorder={(activeId, overId) => update(reorderSessionExercises(session, activeId, overId))}
          renderItem={(ex, i, handle) => (
            <ExerciseCard
              exercise={ex}
              lastSets={lastPerformance(history, ex)}
              prSetId={prFor(ex)?.setId ?? null}
              handle={handle}
              actions={{
                isFirst: i === 0,
                isLast: i === session.exercises.length - 1,
                onReplace: () => setPicking({ kind: 'replace', exercise: ex }),
                onMove: (delta) => update({ ...session, exercises: moveItem(session.exercises, i, delta) }),
                onRemove: () => update(removeExercise(session, ex.id)),
              }}
              onSetChange={(setId, patch) => changeSet(ex, setId, patch)}
              onRestChange={(sec) => update(setRestSec(session, ex.id, sec))}
              onAddSet={() => update(addSet(session, ex.id))}
              onRemoveSet={(setId) => update(removeSet(session, ex.id, setId))}
            />
          )}
        />

        <button
          type="button"
          onClick={() => setPicking({ kind: 'add' })}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-accent font-semibold text-white"
        >
          <Plus className="size-5" aria-hidden /> Add Exercise
        </button>

        <button type="button" onClick={() => void discard()} className="h-12 w-full rounded-xl bg-surface-2 font-semibold text-danger">
          Discard Workout
        </button>
      </div>

      <AnimatePresence>
        {rest && (
          <RestBar rest={rest} onAdjust={(delta) => changeRest(adjustRest(rest, delta))} onSkip={() => changeRest(null)} />
        )}
      </AnimatePresence>

      {picking?.kind === 'add' && (
        <ExercisePicker
          mode="add"
          onClose={() => setPicking(null)}
          onAdd={(picks) => {
            update(addExercises(session, picks))
            setPicking(null)
          }}
        />
      )}
      {picking?.kind === 'replace' && (
        <ExercisePicker
          mode="replace"
          replacing={picking.exercise.name}
          onClose={() => setPicking(null)}
          onReplace={(pick) => {
            update(replaceSessionExercise(session, picking.exercise.id, pick))
            setPicking(null)
          }}
        />
      )}
    </div>
  )
}
