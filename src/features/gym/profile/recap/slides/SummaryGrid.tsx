import confetti from 'canvas-confetti'
import { useEffect } from 'react'

/** Data colours for the burst (canvas needs literals, not theme tokens). */
const CONFETTI_COLORS = ['#ffc21a', '#ff6a1a', '#1a8cff', '#b06bff', '#ffffff']

type Props = { readonly stats: readonly { readonly label: string; readonly value: string }[] }

/** The whole year on one card, with a confetti send-off. */
export const SummaryGrid = ({ stats }: Props) => {
  useEffect(() => {
    void confetti({
      particleCount: 140,
      spread: 100,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.35 },
      colors: CONFETTI_COLORS,
      disableForReducedMotion: true,
      zIndex: 60,
    })
  }, [])

  return (
    <dl className="grid w-full grid-cols-2 gap-2">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse rounded-2xl bg-fg/10 px-3 py-3">
          <dt className="text-sm text-fg/70">{s.label}</dt>
          <dd className="text-2xl font-extrabold tabular-nums">{s.value}</dd>
        </div>
      ))}
    </dl>
  )
}
