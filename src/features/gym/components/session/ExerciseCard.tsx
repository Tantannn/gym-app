import { Check, Dumbbell, Plus } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useState } from 'react'
import { previousSet } from '../../session/sessionLogic'
import { setLabels, type WorkoutExercise, type WorkoutSet } from '../../types'
import { formatPrevious, trackFor, trackHeaders } from '../../progress/trackLogic'
import { entryFor, hasPerSide, isBarbell, prefsForExercise } from '../../weight/weightLogic'
import { togglePerSide, useWeightPrefs } from '../../weight/weightPrefs'
import { barProps } from '../exercise-card/header/barProps'
import { ExerciseHeader } from '../exercise-card/header/ExerciseHeader'
import type { ExerciseMenuActions } from '../exercise-card/header/ExerciseMenu'
import type { DragHandle } from '../exercise-card/SortableList'
import { ADD_SET_BTN, CARD, SET_GRID, TABLE_HEAD, type SetRowMode } from '../exercise-card/styles'
import { PlateCalculator } from '../plates/PlateCalculator'
import { SetRow } from './SetRow'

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
}: Props) => {
  const prefs = useWeightPrefs()
  const entry = entryFor(exercise.exerciseId, prefs)
  const id = exercise.exerciseId
  const track = trackFor(id)
  const [colA, colB] = trackHeaders(track, entry, prefs.unit)
  const [platesOpen, setPlatesOpen] = useState(false)
  const barbell = track === 'weightReps' && isBarbell(id)
  const sided = track === 'weightReps' && hasPerSide(id)
  const labels = setLabels(exercise.sets)
  const exPrefs = prefsForExercise(prefs, id)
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
    />
    <div className={`${SET_GRID[mode]} ${TABLE_HEAD}`}>
      <span aria-hidden>Set</span>
      <span aria-hidden>Previous</span>
      {barbell ? (
        <button
          type="button"
          onClick={() => setPlatesOpen(true)}
          aria-label={`Plate calculator for ${exercise.name}`}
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
        {exercise.sets.map((set, i) => (
          <SetRow
            key={set.id}
            mode={mode}
            exerciseId={id}
            index={i}
            label={labels[i]}
            set={set}
            isPr={set.id === prSetId}
            previous={previousCell(i)}
            entry={entry}
            track={track}
            unit={prefs.unit}
            onChange={(patch) => onSetChange(set.id, patch)}
            onRemove={() => onRemoveSet(set.id)}
          />
        ))}
      </AnimatePresence>
    </ul>
    <button type="button" onClick={onAddSet} className={ADD_SET_BTN}>
      <Plus className="size-5" aria-hidden /> Add Set
    </button>
    {barbell && id && (
      <PlateCalculator exerciseName={exercise.name} exerciseId={id} sets={exercise.sets} open={platesOpen} onOpenChange={setPlatesOpen} />
    )}
  </section>
  )
}
