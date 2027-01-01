import { Drift } from './Drift'

const SKY = ['light-dark(#c3c4f6, #0d1240)', 'light-dark(#ffdcc0, #3a3a8c)'] as const
const MOON = { glow: 'light-dark(#fff6d0, #ffe9a8)', face: 'light-dark(#ffd35c, #ffe08a)', crater: 'light-dark(#f0b73a, #f5c85f)' } as const
const CLOUD = ['light-dark(#ffffff, #5d5bb0)', 'light-dark(#f1ebff, #8582d1)'] as const
const HILL = ['light-dark(#b1abe6, #1d2160)', 'light-dark(#8d85cf, #11143f)'] as const
const LANTERN = { body: '#ff7a3d', light: '#ffd36b' } as const
const STAR = 'light-dark(#ffffff, #fff3cf)'

const Cloud = ({ x, y, s, tone }: { readonly x: number; readonly y: number; readonly s: number; readonly tone: 0 | 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M-44 10A9 9 0 0 1-32-3A14 14 0 0 1-6-9A12 12 0 0 1 16-4A10 10 0 0 1 32 1A7 7 0 0 1 42 10Z"
    fill={CLOUD[tone]}
  />
)

/** Night, or early dusk in light mode: a huge full moon over the clouds, with lanterns floating up to it. */
export const MidAutumnScene = () => (
  <>
    <defs>
      <linearGradient id="moon-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={SKY[0]} />
        <stop offset="1" stopColor={SKY[1]} />
      </linearGradient>
      <radialGradient id="moon-glow">
        <stop offset="0.6" stopColor={MOON.glow} stopOpacity={0.45} />
        <stop offset="1" stopColor={MOON.glow} stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={360} height={220} fill="url(#moon-sky)" />
    {Array.from({ length: 22 }, (_, i) => (
      <circle key={i} cx={(i * 83 + 20) % 360} cy={(i * 31 + 10) % 130} r={i % 4 ? 0.9 : 1.5} fill={STAR} opacity={0.85} />
    ))}
    <circle cx={285} cy={144} r={108} fill="url(#moon-glow)" />
    <circle cx={285} cy={144} r={68} fill={MOON.face} />
    <circle cx={252} cy={104} r={9} fill={MOON.crater} opacity={0.6} />
    <circle cx={322} cy={104} r={6} fill={MOON.crater} opacity={0.6} />
    <circle cx={334} cy={150} r={11} fill={MOON.crater} opacity={0.5} />
    <Cloud x={214} y={158} s={0.9} tone={0} />
    <Cloud x={346} y={178} s={0.9} tone={1} />
    <Cloud x={186} y={66} s={0.5} tone={0} />
    <path d="M0 184Q80 160 180 184T360 178V220H0Z" fill={HILL[0]} />
    <path d="M0 204Q120 188 240 200T360 196V220H0Z" fill={HILL[1]} />
    <Drift
      rising
      count={7}
      piece={() => (
        <>
          <path d="M-6-8H6L8 6Q0 10-8 6Z" fill={LANTERN.body} />
          <ellipse cy={5} rx={5} ry={2.6} fill={LANTERN.light} />
        </>
      )}
    />
  </>
)
