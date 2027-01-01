import { motion } from 'motion/react'

type Props = { readonly items: readonly { readonly name: string; readonly detail: string }[] }

/** Ranked list, revealed from the last place up to number one. */
export const RankList = ({ items }: Props) => (
  <ol className="w-full space-y-2 text-left">
    {items.map((item, i) => (
      <motion.li
        key={item.name}
        className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${i === 0 ? 'bg-fg/20' : 'bg-fg/10'}`}
        initial={{ opacity: 0, x: -32 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 + (items.length - 1 - i) * 0.35, duration: 0.4, ease: 'easeOut' }}
      >
        <span className={`w-7 text-center text-2xl font-extrabold ${i === 0 ? 'text-gold' : ''}`}>{i + 1}</span>
        <span className="min-w-0 flex-1 truncate font-semibold">{item.name}</span>
        <span className="text-sm tabular-nums">{item.detail}</span>
      </motion.li>
    ))}
  </ol>
)
