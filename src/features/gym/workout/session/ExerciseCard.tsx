import { Check, Dumbbell, Plus } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { Button, Pressable } from '@/ui'
import { STEP, suggestBumps, type WeightBump } from '../progression/progressionLogic'
import { toggleRir, useRirExercises } from '../progression/rirPrefs'
import { isImplausibleJump } from '../progression/plausibilityLogic'
import { previousSet } from '../sessionLogic'
import { labelSets, type WorkoutExercise, type WorkoutSet } from '../../types'
import { formatPrevious, trackFor, trackHeaders } from '../../log/trackLogic'
import { entryFor, hasBar, hasPerSide, prefsForExercise } from '../../weight/weightLogic'
import { togglePerSide, useWeightPrefs } from '../../weight/weightPrefs'
import { barProps } from '../../exercise-card/header/barProps'
import { ExerciseHeader } from '../../exercise-card/header/ExerciseHeader'
import type { WeightSuggestionData } from '../../exercise-card/header/WeightSuggestion'
import type { SetTimerProps } from '../../exercise-card/set-inputs/SetTimer'
import type { ExerciseMenuActions } from '../../exercise-card/header/ExerciseMenu'
import type { DragHandle } from '../../exercise-card/SortableList'
import { CARD, SET_GRID, TABLE_HEAD, type SetRowMode } from '../../exercise-card/styles'
import { useWorkoutPrefs } from '../settings/workoutPrefs'
import { PlateCalculator } from '../plates/PlateCalculator'
import { SetRow } from '../set-row/SetRow'

type Props = {
  readonly mode: SetRowMode
  readonly exercise: WorkoutExercise
  readonly lastSets: readonly WorkoutSet[] | null
  /** Ticked set that beats this exercise's best estimated 1RM. */
  readonly prSetId: string | null
  readonly handle: DragHandle
  readonly actions: ExerciseMenuActions
  readonly onSetChange: (setId: string, patch: Partial<Omit<WorkoutSet, 'id'>>) => void
  readonly onRestChange: (seconds: number) => void
  readonly onAddSet: () => void
  readonly onRemoveSet: (setId: string) => void
  /** Live workouts: fill the suggested weights in. Without it, no RIR or suggestion UI. */
  readonly onBumpWeights?: (bumps: readonly WeightBump[]) => void
  /** Live workouts: start/stop button on each timed set. */
  readonly timerFor?: (setId: string) => SetTimerProps
}

export const ExerciseCard = ({
  mode,
  exercise,
  lastSets,
  prSetId,
  handle,
  actions,
  onSetChange,
  onRestChange,
  onAddSet,
  onRemoveSet,
  onBumpWeights,
  timerFor,
}: Props) => {
  const { t } = useTranslation()
  const prefs = useWeightPrefs()
  const rirIds = useRirExercises()
  const { plateCalculator } = useWorkoutPrefs()
  
  const [platesOpen, setPlatesOpen] = useState(false)
  
  const entry = entryFor(exercise.exerciseId, prefs)
  const id = exercise.exerciseId
  const track = trackFor(id)
  const [colA, colB] = trackHeaders(track, entry, prefs.unit)
  const barbell = track === 'weightReps' && hasBar(id)
  const sided = track === 'weightReps' && hasPerSide(id)
  const exPrefs = prefsForExercise(prefs, id)
  const rirCapable = onBumpWeights !== undefined && id !== undefined && (track === 'weightReps' || track === 'reps')
  const asksRir = rirCapable && rirIds.includes(id)
  const bumps = asksRir && track === 'weightReps' ? suggestBumps(lastSets, exercise.sets, prefs.unit) : []
  const suggestion: WeightSuggestionData | undefined =
    bumps.length > 0 && onBumpWeights ? { label: `+${STEP[prefs.unit]} ${prefs.unit}`, onApply: () => onBumpWeights(bumps) } : undefined
  const previousCell = (i: number) => {
    const last = previousSet(lastSets, exercise.sets, i)
    return last && formatPrevious(last, track, sided, entry, exPrefs)
  }
  return (
  <section aria-label={exercise.name} className={CARD}>
    <ExerciseHeader
      name={exercise.name}
      exerciseId={exercise.exerciseId}
      restSec={exercise.restSec}
      onRestChange={onRestChange}
      handle={handle}
      actions={actions}
      perSide={id && sided ? { on: entry === 'perSide', onToggle: () => togglePerSide(id, entry === 'perSide') } : undefined}
      bar={id && barbell ? barProps(id, prefs) : undefined}
      rir={rirCapable ? { on: asksRir, onToggle: () => toggleRir(id) } : undefined}
      suggestion={suggestion}
    />
    <div className={`${SET_GRID[mode]} ${TABLE_HEAD}`}>
      <span aria-hidden>{t('common.set')}</span>
      <span aria-hidden>{t('workout.card.previous')}</span>
      {barbell && plateCalculator ? (
        <Pressable
          onClick={() => setPlatesOpen(true)}
          aria-label={t('workout.card.plateCalculator', { name: exercise.name })}
          className="mx-auto flex h-7 items-center gap-1 rounded-md px-1.5 text-accent uppercase hover:bg-surface-2"
        >
          <Dumbbell className="size-3.5" aria-hidden />
          {colA}
        </Pressable>
      ) : (
        <span aria-hidden>{colA}</span>
      )}
      <span aria-hidden>{colB}</span>
      {mode === 'live' && (
        <span aria-hidden className="flex justify-center">
          <Check className="size-4" aria-hidden />
        </span>
      )}
      <span aria-hidden />
    </div>
    <ul>
      <AnimatePresence initial={false}>
        {labelSets(exercise.sets).map(({ set, label }, i) => (
          <SetRow
            key={set.id}
            mode={mode}
            exerciseId={id}
            index={i}
            label={label}
            set={set}
            isPr={set.id === prSetId}
            implausible={track === 'weightReps' && isImplausibleJump(set, lastSets)}
            previous={previousCell(i)}
            entry={entry}
            track={track}
            unit={prefs.unit}
            asksRir={asksRir}
            onChange={(patch) => onSetChange(set.id, patch)}
            onRemove={() => onRemoveSet(set.id)}
            timer={timerFor?.(set.id)}
          />
        ))}
      </AnimatePresence>
    </ul>
    <Button variant="neutral" onClick={onAddSet} className="w-full">
      <Plus className="size-5" aria-hidden /> {t('workout.card.addSet')}
    </Button>
    {barbell && plateCalculator && id && (
      <PlateCalculator exerciseName={exercise.name} exerciseId={id} sets={exercise.sets} open={platesOpen} onOpenChange={setPlatesOpen} />
    )}
  </section>
  )
}
