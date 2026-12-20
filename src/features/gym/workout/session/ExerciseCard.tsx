import { Check, Dumbbell, Plus } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { STEP, suggestBumps, type WeightBump } from '../progressionLogic'
import { toggleRir, useRirExercises } from '../rirPrefs'
import { isImplausibleJump } from '../plausibilityLogic'
import { previousSet } from '../sessionLogic'
import { labelSets, type WorkoutExercise, type WorkoutSet } from '../../types'
import { formatPrevious, trackFor, trackHeaders } from '../../log/trackLogic'
import { entryFor, hasPerSide, isBarbell, prefsForExercise } from '../../weight/weightLogic'
import { togglePerSide, useWeightPrefs } from '../../weight/weightPrefs'
import { barProps } from '../../exercise-card/header/barProps'
import { ExerciseHeader } from '../../exercise-card/header/ExerciseHeader'
import type { ExerciseNoteData } from '../../exercise-card/header/ExerciseNote'
import { STALL_SESSIONS } from '../../log/stallLogic'
import type { ExerciseMenuActions } from '../../exercise-card/header/ExerciseMenu'
import type { DragHandle } from '../../exercise-card/SortableList'
import { ADD_SET_BTN, CARD, SET_GRID, TABLE_HEAD, type SetRowMode } from '../../exercise-card/styles'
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
  /** Sessions in a row without a new best (live workouts). */
  readonly stalled?: number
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
  stalled,
}: Props) => {
  const { t } = useTranslation()
  const prefs = useWeightPrefs()
  const rirIds = useRirExercises()
  
  const [platesOpen, setPlatesOpen] = useState(false)
  
  const entry = entryFor(exercise.exerciseId, prefs)
  const id = exercise.exerciseId
  const track = trackFor(id)
  const [colA, colB] = trackHeaders(track, entry, prefs.unit)
  const barbell = track === 'weightReps' && isBarbell(id)
  const sided = track === 'weightReps' && hasPerSide(id)
  const exPrefs = prefsForExercise(prefs, id)
  const rirCapable = onBumpWeights !== undefined && id !== undefined && (track === 'weightReps' || track === 'reps')
  const asksRir = rirCapable && rirIds.includes(id)
  const bumps = asksRir && track === 'weightReps' ? suggestBumps(lastSets, exercise.sets, prefs.unit) : []
  // The suggestion wins over the stall: it is something to act on.
  const noteFor = (): ExerciseNoteData | undefined => {
    if (bumps.length > 0 && onBumpWeights) return { kind: 'bump', label: `+${STEP[prefs.unit]} ${prefs.unit}`, onApply: () => onBumpWeights(bumps) }
    if (stalled !== undefined && stalled >= STALL_SESSIONS) return { kind: 'stalled', sessions: stalled }
    return undefined
  }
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
      note={noteFor()}
    />
    <div className={`${SET_GRID[mode]} ${TABLE_HEAD}`}>
      <span aria-hidden>{t('common.set')}</span>
      <span aria-hidden>{t('workout.card.previous')}</span>
      {barbell ? (
        <button
          type="button"
          onClick={() => setPlatesOpen(true)}
          aria-label={t('workout.card.plateCalculator', { name: exercise.name })}
          className="mx-auto flex h-7 items-center gap-1 rounded-md px-1.5 text-accent uppercase hover:bg-surface-2"
        >
          <Dumbbell className="size-3.5" aria-hidden />
          {colA}
        </button>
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
          />
        ))}
      </AnimatePresence>
    </ul>
    <button type="button" onClick={onAddSet} className={ADD_SET_BTN}>
      <Plus className="size-5" aria-hidden /> {t('workout.card.addSet')}
    </button>
    {barbell && id && (
      <PlateCalculator exerciseName={exercise.name} exerciseId={id} sets={exercise.sets} open={platesOpen} onOpenChange={setPlatesOpen} />
    )}
  </section>
  )
}
