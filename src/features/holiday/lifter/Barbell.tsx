import type { ReactNode } from 'react'
import type { Holiday } from '../holidayLogic'

const CANDY = { stripe: '#c8202f', bar: '#fffaf2', red: '#e02b3a', green: '#1f7a4d', cap: '#f4c95d' } as const
const PARTY = { bar: '#f3c969', plate: '#1b2a63', rim: '#f3c969' } as const
/** Bánh chưng: dong leaves tied with bamboo string. */
const CHUNG = { bar: '#6b3410', leaf: '#2f7d32', fold: '#1b5e20', string: '#f3e2b3' } as const
const MOONCAKE = { bar: '#8a4b1c', crust: '#c9772b', top: '#e59a45', print: '#8a4b1c' } as const
const SPOOKY = { bone: '#f5efe0', skin: '#f47a1f', rib: '#c2570c', face: '#1f0f33' } as const

const SIDES = [-26, 26] as const
const SCALLOPS = [0, 45, 90, 135, 180, 225, 270, 315] as const

const Bar = ({ color }: { readonly color: string }) => <rect x={-34} y={-1.6} width={68} height={3.2} rx={1.6} fill={color} />
const Plates = ({ children }: { readonly children: ReactNode }) =>
  SIDES.map((x) => (
    <g key={x} transform={`translate(${x} 0)`}>
      {children}
    </g>
  ))

const BARBELL = {
  christmas: (
    <>
      <Bar color={CANDY.bar} />
      <path d="M-18-1.6L-21 1.6M-12-1.6L-15 1.6M-6-1.6L-9 1.6M0-1.6L-3 1.6M6-1.6L3 1.6M12-1.6L9 1.6M18-1.6L15 1.6" stroke={CANDY.stripe} strokeWidth={2} />
      <Plates>
        <rect x={-2} y={-11.5} width={4} height={3} fill={CANDY.cap} />
        <circle r={9} fill={CANDY.red} />
        <path d="M-8.6-2.5H8.6V2.5H-8.6Z" fill={CANDY.green} />
        <circle cx={-3} cy={-5} r={1.6} fill={CANDY.bar} opacity={0.8} />
      </Plates>
    </>
  ),
  newYear: (
    <>
      <Bar color={PARTY.bar} />
      <Plates>
        <circle r={9.5} fill={PARTY.plate} stroke={PARTY.rim} strokeWidth={1.8} />
        <path d="M0-6L1.8-1.9L6-1.5L2.8 1.3L3.7 5.5L0 3.3L-3.7 5.5L-2.8 1.3L-6-1.5L-1.8-1.9Z" fill={PARTY.rim} />
      </Plates>
    </>
  ),
  lunarNewYear: (
    <>
      <Bar color={CHUNG.bar} />
      <Plates>
        <rect x={-8.5} y={-8.5} width={17} height={17} rx={1.5} fill={CHUNG.leaf} />
        <path d="M-8.5-8.5L8.5 8.5M8.5-8.5L-8.5 8.5" stroke={CHUNG.fold} strokeWidth={0.8} />
        <path d="M-3-8.5V8.5M3-8.5V8.5M-8.5-3H8.5M-8.5 3H8.5" stroke={CHUNG.string} strokeWidth={1.1} />
      </Plates>
    </>
  ),
  midAutumn: (
    <>
      <Bar color={MOONCAKE.bar} />
      <Plates>
        {SCALLOPS.map((deg) => (
          <circle key={deg} cy={-6.6} r={3.2} fill={MOONCAKE.crust} transform={`rotate(${deg})`} />
        ))}
        <circle r={7} fill={MOONCAKE.top} />
        <path d="M0-4.6V4.6M-4.6 0H4.6M-3.2-3.2L3.2 3.2M3.2-3.2L-3.2 3.2" stroke={MOONCAKE.print} strokeWidth={0.9} strokeLinecap="round" />
      </Plates>
    </>
  ),
  halloween: (
    <>
      <Bar color={SPOOKY.bone} />
      <Plates>
        <ellipse rx={10} ry={8.5} fill={SPOOKY.skin} />
        <path d="M-4-8Q-7 0-4 8M4-8Q7 0 4 8" fill="none" stroke={SPOOKY.rib} strokeWidth={1.1} />
        <path d="M-6-1L-3.8-4.4L-1.6-1ZM1.6-1L3.8-4.4L6-1ZM-5.6 2Q0 6.4 5.6 2L2 3.2L0 2L-2 3.2Z" fill={SPOOKY.face} />
      </Plates>
    </>
  ),
} as const satisfies Record<Holiday, ReactNode>

/** Centred on 0,0. The plates are what each holiday would load on a bar. */
export const Barbell = ({ holiday }: { readonly holiday: Holiday }) => BARBELL[holiday]
