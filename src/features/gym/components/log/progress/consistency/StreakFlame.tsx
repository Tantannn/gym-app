import { Flame } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { FlameTier, StreakStatus } from '../../../../progress/calendarLogic'
import { TIER_LOOK } from './flameLook'

const COLD_FLAME = {
  atRisk: 'fill-fire/25 text-fire/60',
  none: 'fill-surface-2 text-muted',
} as const

type Props = { readonly status: StreakStatus; readonly tier: FlameTier }

const glowFor = (lit: boolean, burning: boolean) => {
  if (burning) return { opacity: [0.5, 0.95, 0.5], scale: [0.85, 1.15, 0.85] }
  return lit ? { opacity: [0.45, 0.9, 0.45] } : undefined
}

/** Big streak flame: burns (flicker + glow + hot core) when this week is done, cools down otherwise. */
export const StreakFlame = ({ status, tier }: Props) => {
  const reduceMotion = useReducedMotion()
  const look = TIER_LOOK[tier]
  const lit = status === 'lit'
  const burning = lit && !reduceMotion
  // Phones with "Remove animations" on still get a living flame: a glow that only fades, nothing moves.
  const glow = glowFor(lit, burning)

  return (
    <motion.span
      aria-hidden
      className={`relative flex shrink-0 items-end justify-center ${look.size}`}
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 12 }}
    >
      {lit && (
        <motion.span
          className={`absolute inset-1 rounded-full blur-xl ${look.glow}`}
          animate={glow}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <motion.span
        className="relative size-full origin-bottom"
        animate={
          burning
            ? { scaleY: [1, 1.08, 0.95, 1.05, 1], scaleX: [1, 0.95, 1.03, 0.97, 1], rotate: [0, -3, 2, -1, 0] }
            : undefined
        }
        transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Flame className={`size-full ${lit ? look.flame : COLD_FLAME[status === 'none' ? 'none' : 'atRisk']}`} strokeWidth={1.5} />
        {lit && (
          <motion.span
            className="absolute bottom-[8%] left-1/2 size-[45%] -translate-x-1/2 origin-bottom"
            animate={burning ? { scaleY: [1, 1.15, 0.9, 1] } : undefined}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Flame className={`size-full ${look.core}`} strokeWidth={1.5} />
          </motion.span>
        )}
      </motion.span>
    </motion.span>
  )
}
