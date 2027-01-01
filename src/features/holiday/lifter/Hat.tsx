import type { ReactNode } from 'react'
import type { Holiday } from '../holidayLogic'

const RED = '#c8202f'
const WHITE = '#fffaf2'
const GOLD = '#f6c453'
const PINK = '#ffb3c4'
const PARTY = '#ff5fa2'
const WITCH = '#6d3bb0'
const ORANGE = '#f47a1f'

/** Drawn for a head of radius 5.8 centred on 0,0. */
const HAT = {
  christmas: (
    <>
      <path d="M-5.4-3.4Q-3-12 4-11Q9-10 9-5L6.5-5Q6-7.5 5-6.5L5.4-3.4Z" fill={RED} />
      <rect x={-6.6} y={-4.8} width={13.2} height={3} rx={1.5} fill={WHITE} />
      <circle cx={8} cy={-4} r={2} fill={WHITE} />
    </>
  ),
  newYear: (
    <>
      <path d="M-4.6-3.6L1-14L5-3.2Z" fill={PARTY} />
      <path d="M-2.9-6.8L4-5.8M-1-10.2L2.6-9.6" stroke={GOLD} strokeWidth={1.2} />
      <circle cx={1} cy={-14} r={1.7} fill={GOLD} />
    </>
  ),
  /** Khăn đóng, the round turban worn with áo dài. */
  lunarNewYear: (
    <>
      <path d="M-6.4-1.6Q-7.4-8.6 0-9Q7.4-8.6 6.4-1.6Q0-5 -6.4-1.6Z" fill={RED} />
      <path d="M-6.2-3.6Q0-7.4 6.2-3.6M-5.6-5.8Q0-9 5.6-5.8" fill="none" stroke={GOLD} strokeWidth={0.9} />
    </>
  ),
  /** Jade rabbit ears. */
  midAutumn: (
    <>
      <ellipse cx={-3} cy={-9} rx={2} ry={5.6} fill={WHITE} transform="rotate(-10 -3 -5)" />
      <ellipse cx={3} cy={-9} rx={2} ry={5.6} fill={WHITE} transform="rotate(10 3 -5)" />
      <ellipse cx={-3} cy={-9} rx={0.9} ry={3.8} fill={PINK} transform="rotate(-10 -3 -5)" />
      <ellipse cx={3} cy={-9} rx={0.9} ry={3.8} fill={PINK} transform="rotate(10 3 -5)" />
    </>
  ),
  halloween: (
    <>
      <path d="M-4.6-4L0-12L5-14L4.6-4Z" fill={WITCH} />
      <ellipse cy={-3.8} rx={9} ry={1.7} fill={WITCH} />
      <path d="M-4.4-4.6L-3.7-6.4H4.6V-4.6Z" fill={ORANGE} />
    </>
  ),
} as const satisfies Record<Holiday, ReactNode>

export const Hat = ({ holiday }: { readonly holiday: Holiday }) => HAT[holiday]
