import { newId } from '@/core/newId'
import { useTranslation } from '@/core/i18n'
import { ChevronDown, Plus } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { prSetFor } from '../../log/prLogic'
import { useRef, useState } from 'react'
import { useUid } from '@/features/auth'
import { useInView } from '@/core/useInView'
import { useBackHandler } from '@/core/backButton'
import { askConfirm, showUndo } from '@/ui'
import { getActiveSession, setActiveSession } from '../activeSessionStore'
import { saveWorkout, updateRoutine } from '../../data/gymRepo'
import {
  addExercises,
  addSet,
  countUndoneSets,
  elapsedSec,
  finishSession,
  lastPerformance,
  pauseSession,
  resumeSession,
  removeExercise,
  insertSet,
  removeSet,
  sessionStats,
  reorderSessionExercises,
  replaceSessionExercise,
  setRestSec,
  updateSet,
} from '../sessionLogic'
import { startSetTimer, stopSetTimer } from '../setTimerLogic'
import { adjustRestBy, focusExercise, resetRestTimer, skipRest, startRestAfterTick, syncRestWithSession, useRestTimer } from '../restTimer'
import type { ActiveSession, Workout, WorkoutExercise, WorkoutSet } from '../../types'
import { daysWithRest, moveItem, type ExercisePick } from '../../routines/routineLogic'
import { useRoutines } from '../../data/useGymData'
import { useTick } from '@/core/useTick'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { formatMetric } from '../../log/chart/formatMetric'
import { supersetActions } from '../../exercise-card/superset/supersetLogic'
import { SortableList } from '../../exercise-card/SortableList'
import { ExercisePicker } from '../../exercise/picker/ExercisePicker'
import { confirmDuplicatePicks } from '../../exercise/picker/confirmDuplicatePicks'
import { NoteCard } from '../../note/NoteCard'
import { ExerciseCard } from './ExerciseCard'
import { routineSaveOffer } from './offerRoutineSave'
import { PrToast, type PrNotice } from './PrToast'
import { RestBar } from './RestBar'
import { WorkoutClock } from './WorkoutClock'
import { BodyMap } from '../../exercise/media/BodyMap'
import { useCombinedMedia } from '../../exercise/media/useWorkoutMuscles'

/** Sticky header height (py-2 + 44px buttons + border): the stats row counts as hidden once under it. */
const HEADER_PX = 61

type Picking ={ readonly kind: 'add' } | { readonly kind: 'replace'; readonly exercise: WorkoutExercise }

type Props = {
  readonly session: ActiveSession
  readonly history: readonly Workout[]
  readonly onMinimize: () => void
  /** Called with the saved workout's id, so the caller can show that day. */
  readonly onFinished: (workoutId: string) => void
}

export const ActiveSessionView = ({ session, history, onMinimize, onFinished }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()
  const now = useTick()
  const routines = useRoutines()
  const { unit } = useWeightPrefs()
  const { rest } = useRestTimer()
  useBackHandler(onMinimize)
  const muscles = useCombinedMedia(session.exercises)
  
  const statsRef = useRef<HTMLDListElement>(null)
  const statsInView = useInView(statsRef, HEADER_PX)
  
  const [picking, setPicking] = useState<Picking | null>(null)
  const [pr, setPr] = useState<PrNotice | null>(null)

  const paused = session.pausedAt !== null
  const clock = {
    elapsedSec: elapsedSec(session, now),
    startedAt: session.startedAt,
    paused,
    onTogglePause: () => update(paused ? resumeSession(session) : pauseSession(session)),
  }
  const stats = sessionStats(session)
  const dayNote = routines.data?.find((r) => r.id === session.routineId)?.days.find((d) => d.id === session.dayId)?.note?.trim()
  // Every workout change goes through here, so the running rest always matches the workout.
  const update = (next: ActiveSession) => {
    setActiveSession(uid, next)
    syncRestWithSession(next)
  }

  const prFor = (ex: WorkoutExercise) => prSetFor(history, ex)

  const changeSet = (ex: WorkoutExercise, setId: string, patch: Partial<Omit<WorkoutSet, 'id'>>) => {
    // Ticking a set that is being timed also stops its timer.
    const next = updateSet(patch.isDone ? stopSetTimer(session, setId) : session, ex.id, setId, patch)
    update(next)
    focusExercise(ex.id)
    const after = next.exercises.find((e) => e.id === ex.id)
    const set = after?.sets.find((s) => s.id === setId)
    if (!patch.isDone || !after || !set) return
    startRestAfterTick(next, after, set)
    // Celebrate only when this tick is what made the set the record.
    const record = prFor(after)
    if (record?.setId === setId && prFor(ex)?.setId !== setId)
      setPr({ key: newId(), exerciseId: ex.exerciseId, name: ex.name, value: record.value })
  }

  const timerFor = (ex: WorkoutExercise, setId: string) => ({
    startedAt: session.setTimer?.setId === setId ? session.setTimer.startedAt : null,
    onStart: () => {
      skipRest()
      update(startSetTimer(session, setId))
      focusExercise(ex.id)
    },
    onStop: () => update(stopSetTimer(session, setId)),
  })

  // Finish always asks first. Then, maybe, the routine offer: its answer never cancels the finish.
  const finish = async () => {
    const workout = finishSession(session)
    if (workout.exercises.length === 0) {
      const ok = await askConfirm({
        title: t('workout.noneTicked.title'),
        message: t('workout.noneTicked.message'),
        confirmLabel: t('workout.discardWorkout'),
        tone: 'danger',
      })
      if (!ok) return
    } else {
      const undone = countUndoneSets(session)
      const ok = await askConfirm({
        title: t('workout.finish.title'),
        message: undone > 0 ? t('workout.finish.undone', { count: undone }) : t('workout.finish.allDone'),
        confirmLabel: t('workout.finish.confirm'),
        cancelLabel: t('workout.finish.keepTraining'),
      })
      if (!ok) return
      const offer = routineSaveOffer(uid, session, routines.data ?? [])
      // Firestore rejects bad data synchronously: a failed routine write must not lose the workout.
      if (offer && (await askConfirm({ title: offer.title, message: offer.question, confirmLabel: offer.confirmLabel, cancelLabel: t('common.notNow') }))) {
        try {
          offer.apply()
        } catch (err) {
          console.error('[gym] routine update failed', err)
        }
      }
    }
    resetRestTimer()
    setActiveSession(uid, null)
    if (workout.exercises.length === 0) return
    saveWorkout(uid, workout)
    onFinished(workout.id)
  }

  const discard = async () => {
    const ok = await askConfirm({
      title: t('workout.discard.title'),
      message: t('workout.discard.message'),
      confirmLabel: t('workout.discardWorkout'),
      tone: 'danger',
    })
    if (ok) {
      resetRestTimer()
      setActiveSession(uid, null)
    }
  }

  const addPicked = async (picks: readonly ExercisePick[]) => {
    setPicking(null)
    const toAdd = await confirmDuplicatePicks(picks, session.exercises)
    // Into the latest workout: a set may have been ticked from the notification meanwhile.
    const latest = getActiveSession(uid)
    if (latest && toAdd.length > 0) update(addExercises(latest, toAdd))
  }

  // A rest picked mid-workout sticks to the routine day, so next time starts with it.
  const changeRestSec = (ex: WorkoutExercise, sec: number) => {
    update(setRestSec(session, ex.id, sec))
    const routine = routines.data?.find((r) => r.id === session.routineId)
    const days = routine && session.dayId && daysWithRest(routine.days, session.dayId, ex, sec)
    if (routine && days) updateRoutine(uid, routine.id, { days })
  }

  return (
    <div className="flex min-h-full flex-col">
      <AnimatePresence>{pr && <PrToast key={pr.key} notice={pr} onDone={() => setPr(null)} />}</AnimatePresence>
      <div className="sticky top-0 z-10 -mx-4 border-b border-line bg-bg px-4">
        <header className="flex items-center gap-2 py-2">
          <button
            type="button"
            onClick={onMinimize}
            aria-label={t('workout.minimize')}
            className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-surface-2"
          >
            <ChevronDown className="size-6" aria-hidden />
          </button>
          {/* Once the stats row scrolls under the header, the time takes the name's place. */}
          {statsInView ? (
            <input
              value={session.name}
              onChange={(e) => update({ ...session, name: e.target.value })}
              aria-label={t('workout.name')}
              className="min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none"
            />
          ) : (
            <div className="min-w-0 flex-1">
              <WorkoutClock {...clock} className="h-10 rounded-lg pr-2 text-left text-lg font-semibold text-accent" />
            </div>
          )}
          <button type="button" onClick={() => void finish()} className="h-10 rounded-lg bg-accent px-4 font-semibold text-white">
            {t('workout.finishButton')}
          </button>
        </header>
      </div>

      <dl ref={statsRef} className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2 border-b border-line py-3">
        <div>
          <dt className="text-sm text-muted">{t('workout.duration')}</dt>
          <dd>
            <WorkoutClock {...clock} className="text-lg text-accent" />
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t('workout.volume')}</dt>
          <dd className="text-lg tabular-nums">{formatMetric('weight', stats.volumeKg, unit)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t('common.sets')}</dt>
          <dd className="text-lg tabular-nums">{stats.doneSets}</dd>
        </div>
        <div>
          <dt className="sr-only">{t('workout.muscles')}</dt>
          <dd>
            <BodyMap media={muscles} size="sm" />
          </dd>
        </div>
      </dl>

      {/* Extra bottom room while the rest bar covers the end of the list. */}
      <div className={`flex-1 space-y-3 py-3 ${rest ? 'pb-28' : ''}`}>
        {dayNote && <NoteCard note={dayNote} tone="routine" />}
        {session.exercises.length === 0 && <p className="p-4 text-center text-muted">{t('workout.emptyHint')}</p>}
        <SortableList
          items={session.exercises}
          label={t('workout.exercisesList')}
          onReorder={(activeId, overId) => update(reorderSessionExercises(session, activeId, overId))}
          renderItem={(ex, i, handle) => (
            <ExerciseCard
              mode="live"
              exercise={ex}
              lastSets={lastPerformance(history, ex)}
              timerFor={(setId) => timerFor(ex, setId)}
              prSetId={prFor(ex)?.setId ?? null}
              handle={handle}
              actions={{
                isFirst: i === 0,
                isLast: i === session.exercises.length - 1,
                onReplace: () => setPicking({ kind: 'replace', exercise: ex }),
                onMove: (delta) => update({ ...session, exercises: moveItem(session.exercises, i, delta) }),
                onRemove: () => update(removeExercise(session, ex.id)),
                superset: supersetActions(session.exercises, i, (exercises) => update({ ...session, exercises })),
              }}
              onSetChange={(setId, patch) => changeSet(ex, setId, patch)}
              onRestChange={(sec) => changeRestSec(ex, sec)}
              onAddSet={() => update(addSet(session, ex.id))}
              onBumpWeights={(bumps) => update(bumps.reduce((s, b) => updateSet(s, ex.id, b.setId, { weightKg: b.weightKg }), session))}
              onRemoveSet={(setId) => {
                const index = ex.sets.findIndex((s) => s.id === setId)
                const removed = ex.sets[index]
                update(removeSet(session, ex.id, setId))
                if (!removed) return
                showUndo(t('workout.setDeleted', { n: index + 1 }),() => {
                  // Restore into the latest workout, not this render's copy.
                  const latest = getActiveSession(uid)
                  if (latest) update(insertSet(latest, ex.id, index, removed))
                })
              }}
            />
          )}
        />

        <button
          type="button"
          onClick={() => setPicking({ kind: 'add' })}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-accent font-semibold text-white"
        >
          <Plus className="size-5" aria-hidden /> {t('workout.addExercise')}
        </button>

        <button type="button" onClick={() => void discard()} className="h-12 w-full rounded-xl bg-surface-2 font-semibold text-danger">
          {t('workout.discardWorkout')}
        </button>
      </div>

      <AnimatePresence>
        {rest && (
          <RestBar rest={rest} onAdjust={adjustRestBy} onSkip={skipRest} />
        )}
      </AnimatePresence>

      {picking?.kind === 'add' && (
        <ExercisePicker
          mode="add"
          onClose={() => setPicking(null)}
          onAdd={(picks) => void addPicked(picks)}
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
