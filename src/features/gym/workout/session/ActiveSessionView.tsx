import { newId } from '@/core/newId'
import { useTranslation } from '@/core/i18n'
import { Dumbbell, Plus } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { prSetFor } from '../../log/prLogic'
import { useState } from 'react'
import { useUid } from '@/features/auth'
import { useBackHandler } from '@/core/backButton'
import { askConfirm, Button, showUndo } from '@/ui'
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
import { supersetActions } from '../../exercise-card/superset/supersetLogic'
import { SortableList } from '../../exercise-card/SortableList'
import { ExercisePicker } from '../../exercise/picker/ExercisePicker'
import { confirmDuplicatePicks, confirmDuplicateReplace } from '../../exercise/picker/confirmDuplicatePicks'
import { NoteCard } from '../../note/NoteCard'
import { ExerciseCard } from './ExerciseCard'
import { routineSaveOffer } from './offerRoutineSave'
import { PrToast, type PrNotice } from './PrToast'
import { RestBar } from './RestBar'
import { SessionHeader } from './SessionHeader'
import { resetClock } from '../clock/clockStore'
import { getWorkoutPrefs } from '../settings/workoutPrefs'
import { WorkoutSettings } from '../settings/WorkoutSettings'

type Picking = { readonly kind: 'add' } | { readonly kind: 'replace'; readonly exercise: WorkoutExercise }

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
  const { rest } = useRestTimer()
  useBackHandler(onMinimize)

  const [picking, setPicking] = useState<Picking | null>(null)
  const [pr, setPr] = useState<PrNotice | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const paused = session.pausedAt !== null
  const clock = {
    elapsedSec: elapsedSec(session, now),
    startedAt: session.startedAt,
    paused,
    onTogglePause: () => update(paused ? resumeSession(session) : pauseSession(session)),
  }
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
    if (getWorkoutPrefs().prAlert && record?.setId === setId && prFor(ex)?.setId !== setId)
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
    resetClock()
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
      resetClock()
      setActiveSession(uid, null)
    }
  }

  const addPicked = async (picks: readonly ExercisePick[]) => {
    setPicking(null)
    const toAdd = await confirmDuplicatePicks(picks, session.exercises)
    // Into the latest workout: a set may have been ticked from the notification meanwhile.
    const latest = getActiveSession(uid)
    if (latest && toAdd.length > 0) update(addExercises(latest, toAdd, getWorkoutPrefs().defaultRestSec))
  }

  const replacePicked = async (replacing: WorkoutExercise, pick: ExercisePick) => {
    setPicking(null)
    if (!(await confirmDuplicateReplace(pick, replacing, session.exercises))) return
    const latest = getActiveSession(uid)
    if (latest) update(replaceSessionExercise(latest, replacing.id, pick))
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
      <SessionHeader
        session={session}
        clock={clock}
        onRename={(name) => update({ ...session, name })}
        onMinimize={onMinimize}
        onFinish={() => void finish()}
      />

      {/* Extra bottom room while the rest bar covers the end of the list. */}
      <div className={`flex-1 space-y-3 py-3 ${rest ? 'pb-28' : ''}`}>
        {dayNote && <NoteCard note={dayNote} tone="routine" />}
        {session.exercises.length === 0 && (
          <div className="flex flex-col items-center gap-1 px-4 py-10 text-center">
            <Dumbbell className="mb-3 size-12 text-muted" aria-hidden />
            <p className="text-lg font-semibold">{t('workout.emptyTitle')}</p>
            <p className="text-muted">{t('workout.emptyHint')}</p>
          </div>
        )}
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

        <Button
          size="lg"
          variant="primary"
          onClick={() => setPicking({ kind: 'add' })}
          className="w-full"
        >
          <Plus className="size-5" aria-hidden /> {t('workout.addExercise')}
        </Button>

        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" variant="neutral" onClick={() => setSettingsOpen(true)}>
            {t('settings.title')}
          </Button>
          <Button size="lg" variant="danger" onClick={() => void discard()}>
            {t('workout.discardWorkout')}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {rest && (
          <RestBar rest={rest} onAdjust={adjustRestBy} onSkip={skipRest} />
        )}
      </AnimatePresence>

      {settingsOpen && <WorkoutSettings onClose={() => setSettingsOpen(false)} />}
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
          onReplace={(pick) => void replacePicked(picking.exercise, pick)}
        />
      )}
    </div>
  )
}
