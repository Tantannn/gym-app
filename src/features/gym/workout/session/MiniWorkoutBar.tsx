import { ChevronUp, Trash2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useUid } from '@/features/auth'
import { askConfirm } from '@/ui'
import { useTranslation } from '@/core/i18n'
import { useTick } from '@/core/useTick'
import { setActiveSession } from '../activeSessionStore'
import { resetRestTimer, useRestTimer } from '../restTimer'
import { elapsedSec, formatDuration, restRemainingSec } from '../sessionLogic'
import type { ActiveSession } from '../../types'

type Props = { readonly session: ActiveSession; readonly onOpen: () => void }

/** First exercise that still has an unticked set: what you're "on" right now. */
const currentExercise = (session: ActiveSession) =>
  (session.exercises.find((e) => e.sets.some((s) => !s.isDone)) ?? session.exercises.at(-1))?.name

/** Minimized running workout, docked above the bottom nav. */
export const MiniWorkoutBar = ({ session, onOpen }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()
  const { rest } = useRestTimer()
  const now = useTick(true, rest?.endsAt)

  const elapsed = elapsedSec(session, now)
  const current = currentExercise(session)
  const restLeft = rest ? restRemainingSec(rest, now) : 0

  const discard = async () => {
    const ok = await askConfirm({
      title: t('workout.discard.title'),
      message: t('workout.discard.message'),
      confirmLabel: t('workout.discardWorkout'),
      tone: 'danger',
    })
    if (!ok) return
    resetRestTimer()
    setActiveSession(uid, null)
  }

  return (
    <motion.div
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="px-3 pb-2"
    >
      <div className="flex items-center gap-2 rounded-full border border-line bg-surface p-2 shadow-2xl shadow-black">
        <button
          type="button"
          onClick={onOpen}
          aria-label={t('workout.mini.open', { name: session.name })}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-full text-left focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-2">
            <ChevronUp className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 font-semibold">
              <span className="size-2 shrink-0 rounded-full bg-success" aria-hidden />
              <span className="truncate">{session.name}</span>
              <span className="shrink-0 tabular-nums">{formatDuration(elapsed)}</span>
            </span>
            <span className="block truncate text-sm text-muted">
              {restLeft > 0 && <span className="font-semibold text-accent tabular-nums">{t('workout.mini.rest', { time: formatDuration(restLeft) })}</span>}
              {current ?? t('workout.mini.noExercises')}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => void discard()}
          aria-label={t('workout.discard.aria')}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-danger"
        >
          <Trash2 className="size-5" aria-hidden />
        </button>
      </div>
    </motion.div>
  )
}
