import confetti from 'canvas-confetti'
import { Trophy } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from '@/core/i18n'
import { PR_INFO } from '../../log/prLogic'
import { trackFor } from '../../log/trackLogic'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { ExerciseThumb } from '../../exercise/media/ExerciseThumb'
import { useExerciseMedia } from '../../exercise/media/useExerciseMedia'
import { formatMetric } from '../../log/progress/formatMetric'

export type PrNotice = {
  /** Unique per PR, so a second PR restarts the timer. */
  readonly key: string
  readonly exerciseId?: string
  readonly name: string
  /** Score in the exercise's track unit (kg, reps, seconds or metres). */
  readonly value: number
}

const SHOW_MS = 3500
/** Data colours for the burst: golds + white sparkle (not theme tokens; canvas needs literals). */
const CONFETTI_COLORS = ['#ffc21a', '#ffd95c', '#e8a300', '#ffffff']

const burst = () =>
  confetti({
    particleCount: 90,
    spread: 75,
    startVelocity: 38,
    origin: { x: 0.5, y: 0.12 },
    colors: CONFETTI_COLORS,
    disableForReducedMotion: true,
    zIndex: 60,
  })

type Props = { readonly notice: PrNotice; readonly onDone: () => void }

/** Drops in from the top when a ticked set beats the exercise's best (1RM, reps, time or distance). */
export const PrToast = ({ notice, onDone }: Props) => {
  const { t } = useTranslation()
  const { unit } = useWeightPrefs()
  const media = useExerciseMedia(notice)

  const track = trackFor(notice.exerciseId)
  const { kind } = PR_INFO[track]

  const done = useEffectEvent(onDone)

  useEffect(() => {
    void burst()
    const timer = setTimeout(done, SHOW_MS)
    return () => clearTimeout(timer)
  }, [notice.key])

  return (
    <motion.div
      role="status"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -80, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className="pt-safe pointer-events-none fixed inset-x-0 top-2 z-40 flex justify-center px-4"
    >
      <div className="flex max-w-full items-center gap-3 rounded-full border border-line bg-surface-2 py-2 pr-6 pl-2 shadow-xl">
        <span className="size-12 shrink-0 overflow-hidden rounded-full bg-white">
          <ExerciseThumb name={notice.name} media={media} />
        </span>
        <span className="min-w-0">
          <span className="block truncate">{notice.name}</span>
          <span className="flex items-center gap-1.5 font-medium text-gold">
            <motion.span
              className="flex"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: [0, 1.6, 1], rotate: [-30, 15, 0] }}
              transition={{ duration: 0.6, delay: 0.25 }}
            >
              <Trophy className="size-4 shrink-0 fill-current" aria-hidden />
            </motion.span>
            {t(`progress.pr.${track}`)} – {formatMetric(kind, notice.value, unit)}
          </span>
        </span>
      </div>
    </motion.div>
  )
}
