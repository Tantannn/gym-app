import { motion } from 'motion/react'
import type { ReactNode } from 'react'

const TONE = {
  accent: 'from-accent/60',
  fire: 'from-fire/60',
  gold: 'from-gold/50',
  purple: 'from-flame-purple/60',
  success: 'from-success/50',
} as const

type Props = {
  readonly tone: keyof typeof TONE
  /** Small line that sets up the big one. */
  readonly eyebrow: string
  readonly hero?: ReactNode
  readonly unit?: string
  readonly children?: ReactNode
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.5, ease: 'easeOut' },
}) as const

/** Shared look of every slide: the setup, the big answer, then the detail, arriving one after another. */
export const SlideFrame = ({ tone, eyebrow, hero, unit, children }: Props) => (
  <section
    className={`flex h-full flex-col items-center justify-center gap-6 bg-linear-to-b to-bg px-6 pt-20 pb-24 text-center text-lg ${TONE[tone]}`}
  >
    <motion.h2 className="text-xl font-semibold text-balance" {...rise(0.1)}>
      {eyebrow}
    </motion.h2>
    {hero !== undefined && (
      <motion.p className="max-w-full" {...rise(0.3)}>
        <span className="block text-6xl font-extrabold tracking-tight wrap-break-word first-letter:uppercase">{hero}</span>
        <span className="mt-1 block text-2xl font-semibold">{unit}</span>
      </motion.p>
    )}
    <motion.div className="flex w-full max-w-sm flex-col items-center gap-4 text-balance" {...rise(0.8)}>
      {children}
    </motion.div>
  </section>
)
