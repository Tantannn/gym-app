import { Drift } from './Drift'

const SKY = ['light-dark(#fff0c8, #8f0f14)', 'light-dark(#ffd58a, #c9211f)'] as const
const SUN = 'light-dark(#e23a2e, #e8482f)'
const GOLD = '#f6c453'
/** Thin gold lines drawn straight on the sky. */
const LINE = 'light-dark(#c07a12, #f6c453)'
const WAVE = 'light-dark(#c8201f, #c98a1b)'
const BRANCH = '#4a1712'
const LANTERN = '#e02b20'
/** Hoa đào (north) and hoa mai (south). */
const DAO = { petal: 'light-dark(#ff8fab, #ffb3c4)', heart: '#d6336c' } as const
const MAI = { petal: 'light-dark(#f9b000, #ffd84d)', heart: '#c2410c' } as const
const PETALS = [0, 72, 144, 216, 288] as const

const Blossom = ({ x, y, s, kind }: { readonly x: number; readonly y: number; readonly s: number; readonly kind: typeof DAO | typeof MAI }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {PETALS.map((deg) => (
      <ellipse key={deg} cy={-4.4} rx={3.3} ry={4.4} fill={kind.petal} transform={`rotate(${deg})`} />
    ))}
    <circle r={2} fill={kind.heart} />
  </g>
)

const Lantern = ({ x, y, s }: { readonly x: number; readonly y: number; readonly s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0-60V-14M0 14V30" stroke={LINE} strokeWidth={1.4} />
    <ellipse rx={17} ry={13} fill={LANTERN} />
    <path d="M-7-12Q-12 0-7 12M7-12Q12 0 7 12M0-13V13" fill="none" stroke={GOLD} strokeWidth={1} opacity={0.8} />
    <path d="M-8-15H8V-11H-8ZM-8 11H8V15H-8Z" fill={GOLD} />
    <path d="M-3 18V30M3 18V30" stroke={GOLD} strokeWidth={1} />
  </g>
)

const Cloud = ({ x, y, s }: { readonly x: number; readonly y: number; readonly s: number }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M-34 8H34M-26 8A9 9 0 0 1-12-2A13 13 0 0 1 13-3A9 9 0 0 1 26 8M-6 3A5 5 0 1 1 3 3"
    fill="none"
    stroke={LINE}
    strokeWidth={1.8}
    strokeLinecap="round"
    opacity={0.75}
  />
)

/** Red and gold Tết (gold sky in light mode): a flowering branch, lanterns, curled clouds and a scalloped gold shore. */
export const LunarNewYearScene = () => (
  <>
    <defs>
      <linearGradient id="tet-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={SKY[0]} />
        <stop offset="1" stopColor={SKY[1]} />
      </linearGradient>
      <pattern id="tet-waves" width={28} height={14} patternUnits="userSpaceOnUse">
        <rect width={28} height={14} fill={WAVE} />
        {[14, 9.5, 5].map((r) => (
          <circle key={r} cx={14} cy={14} r={r} fill={WAVE} stroke={GOLD} strokeWidth={1.3} />
        ))}
      </pattern>
    </defs>
    <rect width={360} height={220} fill="url(#tet-sky)" />
    <circle cx={285} cy={140} r={62} fill={SUN} />
    <circle cx={285} cy={140} r={68} fill="none" stroke={LINE} strokeWidth={1.2} opacity={0.7} />
    <Cloud x={196} y={126} s={0.9} />
    <Cloud x={208} y={176} s={0.6} />
    <path d="M360 34Q318 40 292 62Q268 74 236 70M318 46Q306 34 284 32M292 62Q284 78 268 88" fill="none" stroke={BRANCH} strokeWidth={4} strokeLinecap="round" />
    <Blossom x={236} y={70} s={1.3} kind={DAO} />
    <Blossom x={258} y={72} s={0.9} kind={MAI} />
    <Blossom x={284} y={32} s={1.2} kind={MAI} />
    <Blossom x={302} y={44} s={0.9} kind={DAO} />
    <Blossom x={268} y={88} s={1.1} kind={DAO} />
    <Blossom x={318} y={54} s={1.4} kind={DAO} />
    <Blossom x={342} y={36} s={1.1} kind={MAI} />
    <Lantern x={184} y={50} s={0.95} />
    <Lantern x={214} y={28} s={0.7} />
    <path d="M0 200H360V220H0Z" fill="url(#tet-waves)" />
    <Drift
      count={12}
      piece={(i) => <ellipse rx={2.2} ry={3.8} transform={`rotate(${i * 40})`} fill={i % 2 ? DAO.petal : MAI.petal} />}
    />
  </>
)
