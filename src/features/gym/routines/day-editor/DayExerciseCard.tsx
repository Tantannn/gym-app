import { Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from '@/core/i18n'
import { Button, Pressable } from '@/ui'
import { addRoutineSet, patchRoutineSet, removeRoutineSet } from '../routineLogic'
import { trackFor, trackHeaders } from '../../log/trackLogic'
import { MAX_SETS, setLabels, type RoutineExercise } from '../../types'
import { entryFor, hasBar, hasPerSide } from '../../weight/weightLogic'
import { togglePerSide, useWeightPrefs } from '../../weight/weightPrefs'
import { barProps } from '../../exercise-card/header/barProps'
import { SetFields } from '../../exercise-card/set-inputs/SetFields'
import { ExerciseHeader } from '../../exercise-card/header/ExerciseHeader'
import type { ExerciseMenuActions } from '../../exercise-card/header/ExerciseMenu'
import type { DragHandle } from '../../exercise-card/SortableList'
import { SetBadge } from '../../exercise-card/SetBadge'
import { SwipeReveal } from '../../exercise-card/SwipeReveal'
import { CARD, ROW_MOTION, ROW_REMOVE, TABLE_HEAD } from '../../exercise-card/styles'

type Props = {
  readonly exercise: RoutineExercise
  readonly handle: DragHandle
  readonly actions: ExerciseMenuActions
  readonly onChange: (next: RoutineExercise) => void
}

const GRID = 'grid grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1fr)_2rem] items-center gap-3 sm:gap-4'

export const DayExerciseCard = ({ exercise: ex, handle, actions, onChange }: Props) => {
  const { t } = useTranslation()
  const prefs = useWeightPrefs()

  const entry = entryFor(ex.exerciseId, prefs)
  const track = trackFor(ex.exerciseId)
  const [colA, colB] = trackHeaders(track, entry, prefs.unit)
  const labels = setLabels(ex.sets)
  return (
  <section aria-label={ex.name} className={CARD}>
    <ExerciseHeader
      name={ex.name}
      exerciseId={ex.exerciseId}
      restSec={ex.restSec}
      onRestChange={(restSec) => onChange({ ...ex, restSec })}
      handle={handle}
      actions={actions}
      perSide={
        track === 'weightReps' && hasPerSide(ex.exerciseId)
          ? { on: entry === 'perSide', onToggle: () => togglePerSide(ex.exerciseId, entry === 'perSide') }
          : undefined
      }
      bar={track === 'weightReps' && hasBar(ex.exerciseId) ? barProps(ex.exerciseId, prefs) : undefined}
    />
    <div className={`${GRID} ${TABLE_HEAD}`} aria-hidden>
      <span>{t('common.set')}</span>
      <span>{colA}</span>
      <span>{colB}</span>
      <span />
    </div>
    <ol>
      {/* Routine sets have no ids, so rows are keyed by position. */}
      <AnimatePresence initial={false}>
        {ex.sets.map((s, i) => (
          <motion.li key={i} {...ROW_MOTION} className="group">
            <SwipeReveal onDelete={() => onChange(removeRoutineSet(ex, i))}>
              <div className={`${GRID} py-1`}>
                <SetBadge label={labels[i] ?? String(i + 1)} kind={s.kind} position={i + 1} onKindChange={(kind) => onChange(patchRoutineSet(ex, i, { kind }))} onRemove={() => onChange(removeRoutineSet(ex, i))} />
                <SetFields
                  track={track}
                  exerciseId={ex.exerciseId}
                  entry={entry}
                  unit={prefs.unit}
                  values={{ weightKg: s.kg, reps: s.reps, durationSec: s.durationSec, distanceM: s.distanceM }}
                  label={t('routines.editor.setTarget', { name: ex.name, n: i + 1 })}
                  onChange={({ weightKg, ...rest }) =>
                    onChange(patchRoutineSet(ex, i, weightKg === undefined ? rest : { ...rest, kg: weightKg }))
                  }
                />
                <Pressable
                  onClick={() => onChange(removeRoutineSet(ex, i))}
                  aria-label={t('exerciseCard.setRow.remove', { n: i + 1 })}
                  className={ROW_REMOVE}
                >
                  <X className="size-4" aria-hidden />
                </Pressable>
              </div>
            </SwipeReveal>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
    <Button
      variant="neutral"
      disabled={ex.sets.length >= MAX_SETS}
      onClick={() => onChange(addRoutineSet(ex))}
      className="w-full"
    >
      <Plus className="size-5" aria-hidden /> {t('workout.card.addSet')}
    </Button>
  </section>
  )
}
