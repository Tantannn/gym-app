import type { Holiday } from '../holidayLogic'
import { Barbell } from './Barbell'
import { Hat } from './Hat'
import './lifter.css'

const SKIN = '#f2b48c'
const BELT = '#f6c453'
const SHOE = '#2b2f3a'
const OUTFIT = {
  christmas: { top: '#c8202f', legs: '#1f6b45' },
  newYear: { top: '#7c4dff', legs: '#33407f' },
  lunarNewYear: { top: '#f6c453', legs: '#8f0f14' },
  midAutumn: { top: '#d9342b', legs: '#7a1f1a' },
  halloween: { top: '#7c3aed', legs: '#1f0f33' },
} as const satisfies Record<Holiday, { top: string; legs: string }>

/** Right, then left as its mirror image. */
const SIDES = [1, -1] as const

/** Shoulder at 0,0; drawn with the bar overhead, the pose when animations are off. */
const Arm = ({ sleeve }: { readonly sleeve: string }) => (
  <g className="lifter-upper-arm" transform="rotate(23.6)">
    <path d="M0 0V-12.8" />
    <g transform="translate(0 -12.8)">
      <g className="lifter-forearm" transform="rotate(-19.7)">
        <path d="M0 0V-12.8" />
      </g>
    </g>
    <path d="M0 0V-4.5" stroke={sleeve} strokeWidth={5.6} />
  </g>
)

/** The lifter from the app icon in holiday clothes, pressing a set of ten (lifter.css). Feet at y=87, bar overhead at y=25. */
export const Lifter = ({ holiday }: { readonly holiday: Holiday }) => {
  const { top, legs } = OUTFIT[holiday]

  return (
    <>
      {SIDES.map((side) => (
        <g key={side} transform={`translate(54 0) scale(${side} 1)`}>
          <path d="M3.4 67L7 83" stroke={legs} strokeWidth={6.6} strokeLinecap="round" />
          <path d="M3.8 87V85.5Q4 83 7 83Q12 83.4 12.4 87Z" fill={SHOE} />
        </g>
      ))}
      <path d="M54 43V49" stroke={SKIN} strokeWidth={4.6} />
      <path fill={top} d="M47.5 47H60.5Q64.6 47 64.3 51L61 68H47L43.7 51Q43.4 47 47.5 47Z" />
      <path fill={BELT} d="M46.3 64.5H61.7L61 68H47Z" />
      <circle cx={54} cy={39.5} r={5.8} fill={SKIN} />
      <g transform="translate(54 39.5)">
        <Hat holiday={holiday} />
      </g>
      <g fill="none" stroke={SKIN} strokeWidth={4} strokeLinecap="round">
        {SIDES.map((side) => (
          <g key={side} transform={`translate(${54 + side * 7.5} 49.5) scale(${side} 1)`}>
            <Arm sleeve={top} />
          </g>
        ))}
      </g>
      <g transform="translate(54 25)">
        <g className="lifter-bar">
          <Barbell holiday={holiday} />
          {SIDES.map((side) => (
            <circle key={side} cx={side * 13.5} r={2.5} fill={SKIN} />
          ))}
        </g>
      </g>
    </>
  )
}
