import { Check, X } from 'lucide-react'
import { motion } from 'motion/react'
import type { PreviousCell, Track } from '../../progress/trackLogic'
import type { WorkoutSet } from '../../types'
import type { WeightEntry, WeightUnit } from '../../weight/weightLogic'
import { SetFields } from '../exercise-card/set-inputs/SetFields'
import { SetBadge } from '../exercise-card/SetBadge'
import { SwipeReveal } from '../exercise-card/SwipeReveal'
import { ROW_MOTION, ROW_REMOVE, SET_GRID, type SetRowMode } from '../exercise-card/styles'
import { PrMedal } from './PrMedal'

type Props = {
  readonly mode: SetRowMode
  readonly index: number
  readonly exerciseId: string | undefined
  /** Set-type letter or the working-set number. */
  readonly label: string
  readonly set: WorkoutSet
  readonly isPr: boolean
  readonly previous: PreviousCell | null
  readonly entry: WeightEntry
  readonly track: Track
  readonly unit: WeightUnit
  readonly onChange: (patch: Partial<Omit<WorkoutSet, 'id'>>) => void
  readonly onRemove: () => void
}

export const SetRow = ({ mode, index, exerciseId, label, set, isPr, previous, entry, track, unit, onChange, onRemove }: Props) => (
  <motion.li {...ROW_MOTION} className="group">
    <SwipeReveal onDelete={onRemove}>
      <div className={`${SET_GRID[mode]} rounded-lg py-1 transition-colors duration-300 ${set.isDone ? 'bg-success/15 [&_input]:border-transparent [&_input]:font-semibold' : ''}`}>
        <SetBadge
          label={label}
          kind={set.kind}
          position={index + 1}
          onKindChange={(kind) => onChange({ kind })}
          onRemove={onRemove}
        />
        <span className="flex min-w-0 flex-col items-center text-sm text-muted tabular-nums" aria-label={`Set ${index + 1} previous`}>
          <span className="max-w-full truncate">{previous?.main ?? '—'}</span>
          {previous?.sub && <span className="max-w-full truncate text-[10px] leading-none">{previous.sub}</span>}
        </span>
        <SetFields track={track} exerciseId={exerciseId} entry={entry} unit={unit} values={set} label={`Set ${index + 1}`} onChange={onChange} />
        {mode === 'live' && (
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
        )}
        {isPr ? (
          <PrMedal label={`Set ${index + 1}, personal record`} />
        ) : (
          <button type="button" onClick={onRemove} aria-label={`Remove set ${index + 1}`} className={ROW_REMOVE}>
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </SwipeReveal>
  </motion.li>
)
