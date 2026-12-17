import { Trophy } from 'lucide-react'
import { motion } from 'motion/react'

/**
 * Gold medal: pops in with a wobble, then a light streak sweeps across it now and then (the "shine").
 * The streak is a gradient clipped to the trophy shape with a CSS mask of the same icon.
 */
export const PrMedal = ({ label }: { readonly label: string }) => (
  <motion.span
    role="img"
    aria-label={label}
    initial={{ scale: 0, rotate: -40 }}
    animate={{ scale: [0, 1.5, 0.9, 1], rotate: [-40, 18, -10, 0] }}
    transition={{ duration: 0.7, ease: 'easeOut' }}
    className="relative mx-auto flex size-7 items-center justify-center text-gold drop-shadow-[0_0_6px_var(--gold)]"
  >
    <Trophy className="size-6 fill-current" aria-hidden />
    <span aria-hidden className="pr-shine absolute inset-0 overflow-hidden">
      <motion.span
        className="absolute inset-y-0 -left-full w-full bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.95)_50%,transparent_70%)]"
        animate={{ x: ['0%', '200%'] }}
        transition={{ duration: 0.9, delay: 0.6, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
      />
    </span>
  </motion.span>
)
