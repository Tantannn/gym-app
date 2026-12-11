import { Check, X } from 'lucide-react'
import { motion } from 'motion/react'
import type { Track } from '../../progress/trackLogic'
import type { WorkoutSet } from '../../types'
import type { WeightEntry, WeightUnit } from '../../weight/weightLogic'
import { SetFields } from '../exercise-card/set-inputs/SetFields'
import { PerSideTotal } from '../exercise-card/set-inputs/PerSideTotal'
import { SetBadge } from '../exercise-card/SetBadge'
import { SwipeReveal } from '../exercise-card/SwipeReveal'
import { ROW_MOTION, ROW_REMOVE } from '../exercise-card/styles'
import { PrMedal } from './PrMedal'

type Props = {
  readonly index: number
  /** Set-type letter or the working-set number. */
  readonly label: string
  readonly set: WorkoutSet
  readonly isPr: boolean
  readonly previous: string | null
  readonly entry: WeightEntry
  readonly track: Track
  readonly unit: WeightUnit
  readonly onChange: (patch: Partial<Omit<WorkoutSet, 'id'>>) => void
  readonly onRemove: () => void
}

/**
 * Shared with ExerciseCard's header row so columns line up. Last column: the PR medal, else the
 * hover-only remove button (touch: swipe left, or the set-number menu).
 */
export const SET_GRID =
  'grid grid-cols-[2.25rem_minmax(0,1fr)_4.5rem_4.5rem_2.5rem_2rem] items-center gap-1.5 sm:grid-cols-[2.25rem_minmax(0,1fr)_5.5rem_5.5rem_2.5rem_2rem] sm:gap-2'

export const SetRow = ({ index, label, set, isPr, previous, entry, track, unit, onChange, onRemove }: Props) => (
  <motion.li {...ROW_MOTION} className="group">
    <SwipeReveal onDelete={onRemove}>
      {/* Highlight on the inputs line only; the per-side total sits below it, outside the green. */}
      <div className={`${SET_GRID} rounded-lg py-1 transition-colors duration-300 ${set.isDone ? 'bg-success/15 [&_input]:border-transparent [&_input]:font-semibold' : ''}`}>
        <SetBadge
          label={label}
          kind={set.kind}
          position={index + 1}
          onKindChange={(kind) => onChange({ kind })}
          onRemove={onRemove}
        />
        <span className="truncate text-center text-sm text-muted tabular-nums" aria-label={`Set ${index + 1} previous`}>
          {previous ?? '—'}
        </span>
        <SetFields track={track} entry={entry} unit={unit} values={set} label={`Set ${index + 1}`} onChange={onChange} />
        <button
          type="button"
          role="checkbox"
          aria-checked={set.isDone}
          aria-label={`Set ${index + 1} done`}
          onClick={() => onChange({ isDone: !set.isDone })}
          className={`flex h-10 w-full items-center justify-center rounded-lg transition-colors ${set.isDone ? 'bg-success text-white' : 'bg-surface-2 text-muted'}`}
        >
          <motion.span
            key={String(set.isDone)}
            initial={set.isDone ? { scale: 0.4 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            className="flex"
          >
            <Check className="size-5" strokeWidth={3} aria-hidden />
          </motion.span>
        </button>
        {isPr ? (
          <PrMedal label={`Set ${index + 1}, personal record`} />
        ) : (
          <button type="button" onClick={onRemove} aria-label={`Remove set ${index + 1}`} className={ROW_REMOVE}>
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
      {track === 'weightReps' && entry === 'perSide' && (
        <div className={`${SET_GRID} pb-1.5`}>
          <PerSideTotal totalKg={set.weightKg} column="col-start-3" />
        </div>
      )}
    </SwipeReveal>
  </motion.li>
)
