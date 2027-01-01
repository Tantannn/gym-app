import type { ReactNode } from 'react'

const COUNT = 18

/** Spread by fixed steps, not Math.random: render stays pure and the pieces still look scattered. */
const SPOTS = Array.from({ length: COUNT }, (_, i) => ({
  x: (i * 67 + 11) % 360,
  y: (i * 41 + 9) % 200,
  scale: 0.6 + ((i * 3) % 5) * 0.2,
  timing: { animationDuration: `${8 + ((i * 5) % 6)}s`, animationDelay: `-${(i * 7) % 13}s` },
}))

type Props = {
  /** Drawn around 0,0; called with the piece's number for variety. */
  readonly piece: (i: number) => ReactNode
  readonly count?: number
  /** Float up instead, like lanterns. */
  readonly rising?: boolean
}

/** Pieces drifting through a scene (snow, petals, lanterns). Without animations they just hang there. */
export const Drift = ({ piece, count = COUNT, rising = false }: Props) =>
  SPOTS.slice(0, count).map((s, i) => (
    <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.scale})`}>
      <g className={rising ? 'holiday-rise' : 'holiday-drift'} style={s.timing}>
        {piece(i)}
      </g>
    </g>
  ))
