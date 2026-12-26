import { Check, TriangleAlert, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import type { PreviousCell, Track } from '../../log/trackLogic'
import { isWarmup, type WorkoutSet } from '../../types'
import type { WeightEntry, WeightUnit } from '../../weight/weightLogic'
import { SetFields } from '../../exercise-card/set-inputs/SetFields'
import type { SetTimerProps } from '../../exercise-card/set-inputs/SetTimer'
import { SetBadge } from '../../exercise-card/SetBadge'
import { SwipeReveal } from '../../exercise-card/SwipeReveal'
import { ROW_MOTION, ROW_REMOVE, SET_GRID, type SetRowMode } from '../../exercise-card/styles'
import { PrMedal } from './PrMedal'
import { RirPicker } from './RirPicker'

type Props = {
  readonly mode: SetRowMode
  readonly index: number
  readonly exerciseId: string | undefined
  /** Set-type letter or the working-set number. */
  readonly label: string
  readonly set: WorkoutSet
  readonly isPr: boolean
  /** Weight far above last time's top set: shows a warning in place of the remove button. */
  readonly implausible: boolean
  readonly previous: PreviousCell | null
  readonly entry: WeightEntry
  readonly track: Track
  readonly unit: WeightUnit
  /** The exercise tracks reps in reserve: ticking a working set asks for it. */
  readonly asksRir: boolean
  readonly onChange: (patch: Partial<Omit<WorkoutSet, 'id'>>) => void
  readonly onRemove: () => void
  readonly timer?: SetTimerProps
}

export const SetRow = ({ mode, index, exerciseId, label, set, isPr, implausible, previous, entry, track, unit, asksRir, onChange, onRemove, timer }: Props) => {
  const { t } = useTranslation()

  const [rirAnchor, setRirAnchor] = useState<DOMRect | null>(null)
  const [whyOpen, setWhyOpen] = useState(false)

  const name = t('exerciseCard.setRow.name', { n: index + 1 })
  const rated = set.isDone && set.rir !== null

  return (
    <motion.li {...ROW_MOTION} className="group pb-1">
      <SwipeReveal onDelete={onRemove}>
        <div className={`${SET_GRID[mode]} rounded-lg py-1 transition-colors duration-300 ${set.isDone ? 'bg-success/15 [&_input]:border-transparent [&_input]:font-semibold' : ''}`}>
          <SetBadge
            label={label}
            kind={set.kind}
            position={index + 1}
            onKindChange={(kind) => onChange({ kind })}
            onRemove={onRemove}
          />
          <span className="flex min-w-0 flex-col items-center text-sm text-muted tabular-nums" aria-label={t('exerciseCard.setRow.previous', { name })}>
            <span className="max-w-full truncate">{previous?.main ?? '—'}</span>
            {previous?.sub && <span className="max-w-full truncate text-[10px] leading-none">{previous.sub}</span>}
          </span>
          <SetFields track={track} exerciseId={exerciseId} entry={entry} unit={unit} values={set} label={name} onChange={onChange} timer={set.isDone ? undefined : timer} />
          {mode === 'live' && (
            <button
              type="button"
              role="checkbox"
              aria-checked={set.isDone}
              aria-label={
                set.isDone && set.rir !== null
                  ? t('exerciseCard.setRow.doneRir', { name, count: set.rir })
                  : t('exerciseCard.setRow.done', { name })
              }
              onClick={(e) => {
                const done = !set.isDone
                onChange({ isDone: done })
                if (done && asksRir && !isWarmup(set)) setRirAnchor(e.currentTarget.getBoundingClientRect())
              }}
              className={`relative flex h-10 w-full items-center justify-center rounded-lg transition-colors ${set.isDone ? 'bg-success text-white' : 'bg-surface-2 text-muted'}`}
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
              {rated && (
                <span className="absolute top-0.5 right-1 text-[10px] leading-none font-bold tabular-nums" aria-hidden>
                  {set.rir}
                </span>
              )}
            </button>
          )}
          {isPr && <PrMedal label={t('exerciseCard.setRow.pr', { name })} />}
          {!isPr && implausible && (
            <button
              type="button"
              onClick={() => setWhyOpen((o) => !o)}
              aria-expanded={whyOpen}
              aria-label={t('exerciseCard.setRow.implausible', { name })}
              className="mx-auto flex size-7 items-center justify-center rounded text-gold"
            >
              <TriangleAlert className="size-5" aria-hidden />
            </button>
          )}
          {!isPr && !implausible && (
            <button type="button" onClick={onRemove} aria-label={t('exerciseCard.setRow.remove', { n: index + 1 })} className={ROW_REMOVE}>
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </SwipeReveal>
      {implausible && whyOpen && (
        <p className="px-2 pt-1 text-xs text-gold">{t('exerciseCard.setRow.implausibleWhy')}</p>
      )}
      {rirAnchor && (
        <RirPicker anchor={rirAnchor} label={name} rir={set.rir} onPick={(rir) => onChange({ rir })} onClose={() => setRirAnchor(null)} />
      )}
    </motion.li>
  )
}
