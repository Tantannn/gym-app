import { Drift } from './Drift'

const SKY = ['light-dark(#a9d0ee, #0c2138)', 'light-dark(#e6f3fc, #3d6d94)'] as const
const SNOW = ['light-dark(#9cc3e0, #6f9dbf)', 'light-dark(#cfe4f3, #3a627f)', 'light-dark(#ffffff, #eef6fc)'] as const
const PINE = ['light-dark(#2c6b50, #12382b)', 'light-dark(#3a8362, #1c5140)'] as const
const TRUNK = '#3b2016'
const GOLD = '#f4c95d'
const HOUSE = { wall: '#5b2a1e', roof: '#fffaf2', door: '#2f140e' } as const
const RED = '#e02b3a'
const GREEN = '#2f9e62'
const BULBS = [RED, GOLD, GREEN] as const
const COAL = '#1f2933'
const CARROT = '#f28c28'
/** x, y and colour of the baubles on the decorated pine. */
const BAUBLES = [
  [-5, -29, RED],
  [4, -32, GOLD],
  [0, -23, RED],
  [-10, -12, GOLD],
  [-2, -13, RED],
  [7, -16, GOLD],
  [11, -11, RED],
] as const

const Pine = ({ x, y, s, tone }: { readonly x: number; readonly y: number; readonly s: number; readonly tone: 0 | 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-2.5} y={-6} width={5} height={8} fill={TRUNK} />
    <path d="M0-46L13-26H7L18-8H-18L-7-26H-13Z" fill={PINE[tone]} />
    <path d="M0-46L6-37Q2-34 0-37Q-3-34-6-37ZM-13-26L-9-32Q0-24 9-32L13-26H7Q0-20-7-26Z" fill={SNOW[2]} opacity={0.9} />
    {tone === 1 && (
      <>
        {BAUBLES.map(([cx, cy, color]) => (
          <circle key={cx} cx={cx} cy={cy} r={1.9} fill={color} />
        ))}
        <path d="M0-53L1.9-48.6L6.6-48.2L3-45.1L4.1-40.5L0-43L-4.1-40.5L-3-45.1L-6.6-48.2L-1.9-48.6Z" fill={GOLD} className="holiday-twinkle" />
      </>
    )}
  </g>
)

const Gift = ({ x, y, box, ribbon }: { readonly x: number; readonly y: number; readonly box: string; readonly ribbon: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-6} y={-10} width={12} height={10} rx={1} fill={box} />
    <path d="M0-10V0M-6-6H6M0-10Q-5-15-4-11ZM0-10Q5-15 4-11Z" fill="none" stroke={ribbon} strokeWidth={1.8} />
  </g>
)

const Snowman = ({ x, y }: { readonly x: number; readonly y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-8-16L-15-22M8-16L15-22" stroke={TRUNK} strokeWidth={1.4} strokeLinecap="round" />
    <g fill={SNOW[2]} stroke={SNOW[0]} strokeWidth={0.8}>
      <circle cy={-9} r={10} />
      <circle cy={-24} r={7} />
    </g>
    <path d="M-6.5-19.5Q0-16 6.5-19.5M4-18L6-11" fill="none" stroke={RED} strokeWidth={2.6} strokeLinecap="round" />
    <path d="M-7-29.5H7M-4.5-30V-37H4.5V-30Z" fill={COAL} stroke={COAL} strokeWidth={1.6} />
    <path d="M-4.5-31.6H4.5" stroke={GREEN} strokeWidth={1.8} />
    <g fill={COAL}>
      <circle cx={-2.4} cy={-25.5} r={0.9} />
      <circle cx={2.4} cy={-25.5} r={0.9} />
      <circle cy={-11} r={1} />
      <circle cy={-6.5} r={1} />
    </g>
    <path d="M0-24.2L-6-22.6L0-22Z" fill={CARROT} />
  </g>
)

/** Cold blue night (icy morning in light mode) where only the decorations are red, green and gold. */
export const ChristmasScene = () => (
  <>
    <defs>
      <linearGradient id="xmas-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={SKY[0]} />
        <stop offset="1" stopColor={SKY[1]} />
      </linearGradient>
    </defs>
    <rect width={360} height={220} fill="url(#xmas-sky)" />
    <path d="M0 2Q45 24 90 6T180 6T270 6T360 4" fill="none" stroke={PINE[1]} strokeWidth={2} />
    {Array.from({ length: 15 }, (_, i) => (
      <circle
        key={i}
        cx={12 + i * 24}
        cy={i % 4 < 2 ? 15 : 9}
        r={3.4}
        fill={BULBS[i % BULBS.length]}
        className="holiday-twinkle"
        style={{ animationDelay: `${(i % 4) * 0.4}s` }}
      />
    ))}
    <path d="M0 150Q70 112 150 142T360 122V220H0Z" fill={SNOW[0]} opacity={0.55} />
    <Pine x={212} y={146} s={0.7} tone={0} />
    <Pine x={194} y={152} s={0.95} tone={1} />
    <Pine x={346} y={142} s={0.8} tone={0} />
    <path d="M0 176Q90 142 190 168T360 156V220H0Z" fill={SNOW[1]} />
    <g transform="translate(214 140)">
      <rect x={17} y={-12} width={6} height={14} fill={HOUSE.wall} />
      <rect width={30} height={26} fill={HOUSE.wall} />
      <path d="M-5 3L15-14L35 3Z" fill={HOUSE.roof} />
      <rect x={4} y={8} width={8} height={8} fill={GOLD} />
      <rect x={18} y={10} width={8} height={16} fill={HOUSE.door} />
    </g>
    <path d="M0 202Q110 180 220 196T360 190V220H0Z" fill={SNOW[2]} />
    <Gift x={222} y={203} box={RED} ribbon={GOLD} />
    <Gift x={237} y={206} box={GREEN} ribbon={SNOW[2]} />
    <Snowman x={336} y={200} />
    <Drift piece={() => <circle r={2.2} fill={SNOW[2]} opacity={0.9} />} />
  </>
)
