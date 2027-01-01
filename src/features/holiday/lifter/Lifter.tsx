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

/** Hat.tsx draws for a head of radius 5.8. */
const HEAD_R = 4.9
const HAT_SCALE = HEAD_R / 5.8

/** Limbs hang from 0,0; lifter.css places, turns and shortens them (lengths shared with scripts/gen-lifter-css.mjs). */
const Leg = ({ color }: { readonly color: string }) => (
  <>
    <g fill="none" stroke={color} strokeLinecap="round">
      <path className="lifter-shin" d="M0 0V10.2" strokeWidth={4.8} />
      <path className="lifter-thigh" d="M0 0V10.2" strokeWidth={6.2} />
    </g>
    <path d="M3.4 87V85.6Q3.8 83 6.4 83Q11.2 83.6 11.6 87Z" fill={SHOE} />
  </>
)

const Arm = ({ sleeve }: { readonly sleeve: string }) => (
  <g fill="none" stroke={SKIN} strokeLinecap="round">
    <g className="lifter-upper-arm">
      <path d="M0 0V10.8" strokeWidth={4} />
      <path d="M0 0V4.6" stroke={sleeve} strokeWidth={5.4} />
    </g>
    <path className="lifter-forearm" d="M0 0V10.8" strokeWidth={4} />
  </g>
)

/** A lifter in holiday clothes, pressing a set of ten. Feet at y=87, bar overhead at y=29.3, the pose when animations are off. */
export const Lifter = ({ holiday }: { readonly holiday: Holiday }) => {
  const { top, legs } = OUTFIT[holiday]

  return (
    <g transform="translate(54 0)">
      {SIDES.map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <Leg color={legs} />
        </g>
      ))}
      <g className="lifter-body">
        <path fill={legs} d="M-6.2 62H6.2L6.4 66.5Q3 68.5 0 67Q-3 68.5-6.4 66.5Z" />
        <path d="M0 43V49" stroke={SKIN} strokeWidth={4.2} />
        <path fill={top} d="M-2.6 46.6H2.6L7.4 47.4Q9.4 48.2 8.9 51.5L6.2 63H-6.2L-8.9 51.5Q-9.4 48.2-7.4 47.4Z" />
        <path fill={BELT} d="M-6.6 61H6.6L6.2 64H-6.2Z" />
        <circle cy={40.6} r={HEAD_R} fill={SKIN} />
        <g transform={`translate(0 40.6) scale(${HAT_SCALE})`}>
          <Hat holiday={holiday} />
        </g>
        {SIDES.map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <Arm sleeve={top} />
          </g>
        ))}
        <g className="lifter-bar">
          <Barbell holiday={holiday} />
          {SIDES.map((side) => (
            <circle key={side} cx={side * 16} r={2.4} fill={SKIN} />
          ))}
        </g>
      </g>
    </g>
  )
}
