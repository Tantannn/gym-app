const SKY = ['light-dark(#dcc4f7, #160a2b)', 'light-dark(#ffd9b0, #5a2382)'] as const
const MOON = ['#ff9b3d', '#f47a1f'] as const
const SHADOW = ['light-dark(#bd9be0, #2c1247)', 'light-dark(#5b2d8a, #12071f)'] as const
const PUMPKIN = { skin: '#f47a1f', rib: '#c2570c', stem: '#4d7c0f', light: '#ffe08a' } as const
const BATS = [
  { x: 206, y: 74, s: 1, delay: 0 },
  { x: 176, y: 48, s: 0.7, delay: 0.5 },
  { x: 238, y: 40, s: 0.6, delay: 0.9 },
  { x: 168, y: 88, s: 0.6, delay: 0.3 },
] as const

const Pumpkin = ({ x, y, s }: { readonly x: number; readonly y: number; readonly s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-1-10Q-1-16 4-17L5-14Q2-13 2-10Z" fill={PUMPKIN.stem} />
    <ellipse rx={14} ry={11} fill={PUMPKIN.skin} />
    <path d="M-6-10Q-11 0-6 10M6-10Q11 0 6 10" fill="none" stroke={PUMPKIN.rib} strokeWidth={1.5} />
    <path d="M-8-1L-5-6L-2-1ZM2-1L5-6L8-1ZM-8 3Q0 9 8 3L5 4L3 2L0 5L-3 2L-5 4Z" fill={PUMPKIN.light} className="holiday-twinkle" />
  </g>
)

/** Night, or a lilac sunset in light mode: a haunted hill against a huge orange moon, with bats and lit pumpkins. */
export const HalloweenScene = () => (
  <>
    <defs>
      <linearGradient id="hw-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={SKY[0]} />
        <stop offset="1" stopColor={SKY[1]} />
      </linearGradient>
    </defs>
    <rect width={360} height={220} fill="url(#hw-sky)" />
    <circle cx={285} cy={140} r={78} fill={MOON[0]} opacity={0.18} />
    <circle cx={285} cy={140} r={64} fill={MOON[0]} />
    <circle cx={258} cy={118} r={8} fill={MOON[1]} opacity={0.6} />
    <circle cx={314} cy={108} r={11} fill={MOON[1]} opacity={0.5} />
    <path d="M0 176Q60 150 130 166T260 168T360 158V220H0Z" fill={SHADOW[0]} />
    <g transform="translate(184 164)" fill={SHADOW[1]}>
      <path d="M0 4V-28H10V-44L17-58L24-44V-34H38V4ZM8-28L24-46L42-32H36Z" />
      <path d="M14-38H20V-31H14ZM6-20H12V-12H6ZM24-22H31V-13H24Z" fill={PUMPKIN.light} className="holiday-twinkle" />
    </g>
    <path d="M352 200Q346 160 350 128M349 152Q336 140 334 124M350 140Q360 130 360 118M336 138L326 134" fill="none" stroke={SHADOW[1]} strokeWidth={4} strokeLinecap="round" />
    {BATS.map((b) => (
      <g key={b.x} transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
        <path
          className="holiday-flap"
          style={{ animationDelay: `-${b.delay}s` }}
          d="M0 3L-3-4L-1-2H1L3-4L2 0Q10-9 18-5Q13-3 13 3Q9 0 7 4Q3 2 0 7Q-3 2-7 4Q-9 0-13 3Q-13-3-18-5Q-10-9-2 0Z"
          fill={SHADOW[1]}
        />
      </g>
    ))}
    <path d="M0 202Q120 186 240 198T360 194V220H0Z" fill={SHADOW[1]} />
    <Pumpkin x={222} y={196} s={0.8} />
    <Pumpkin x={200} y={201} s={0.55} />
  </>
)
