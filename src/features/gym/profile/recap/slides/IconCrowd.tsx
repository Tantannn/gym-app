import { motion } from 'motion/react'

/** Icon size by how many must fit; the last one covers MAX_ICONS. */
const SIZES = [
  { upTo: 4, className: 'text-6xl' },
  { upTo: 12, className: 'text-5xl' },
  { upTo: 24, className: 'text-4xl' },
] as const
const SMALLEST = 'text-2xl'
/** Beyond this the crowd stops growing; the text below still gives the real number. */
const MAX_ICONS = 50
const POP_IN_SEC = 1.5

type Props = { readonly icon: string; readonly count: number }

/** The icon repeated `count` times, popping in one by one. Decorative: say the number in text too. */
export const IconCrowd = ({ icon, count }: Props) => {
  const shown = Math.min(count, MAX_ICONS)
  const size = SIZES.find((s) => shown <= s.upTo)?.className ?? SMALLEST

  return (
    <div aria-hidden className={`flex flex-wrap justify-center gap-1 leading-tight ${size}`}>
      {Array.from({ length: shown }, (_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 + (i / shown) * POP_IN_SEC, type: 'spring', stiffness: 400, damping: 18 }}
        >
          {icon}
        </motion.span>
      ))}
    </div>
  )
}
