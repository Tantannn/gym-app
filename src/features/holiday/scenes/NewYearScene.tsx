const SKY = ['light-dark(#c3d4fb, #050a24)', 'light-dark(#ffe2b8, #1b2a63)'] as const
/** Light mode only: the first sunrise of the year. */
const SUN = 'light-dark(#ff9d5c, transparent)'
const CITY = ['light-dark(#a9b6e0, #16214f)', 'light-dark(#7f8dc6, #0a1030)'] as const
const WINDOW = 'light-dark(#fff6d8, #f3c969)'
const STAR = 'light-dark(#ffffff, #fdf3d0)'
const BURSTS = [
  { x: 196, y: 52, r: 34, color: 'light-dark(#c98a00, #f3c969)', delay: 0 },
  { x: 312, y: 46, r: 28, color: 'light-dark(#e0357f, #ff5fa2)', delay: 0.9 },
  { x: 246, y: 92, r: 22, color: 'light-dark(#1f8fd0, #5fd4ff)', delay: 1.7 },
  { x: 128, y: 84, r: 20, color: 'light-dark(#7c4dff, #b58bff)', delay: 2.3 },
] as const
/** x, width, height. */
const TOWERS = [
  [0, 30, 48], [34, 22, 70], [60, 34, 40], [98, 20, 84], [122, 30, 54], [156, 24, 74], [184, 34, 46], [222, 22, 64], [248, 36, 38], [288, 24, 72], [316, 44, 50],
] as const
const RAYS = Array.from({ length: 12 }, (_, i) => i * 30)

/** Midnight skyline (sunrise in light mode) under gold, pink and blue fireworks. */
export const NewYearScene = () => (
  <>
    <defs>
      <linearGradient id="ny-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={SKY[0]} />
        <stop offset="1" stopColor={SKY[1]} />
      </linearGradient>
    </defs>
    <rect width={360} height={220} fill="url(#ny-sky)" />
    {Array.from({ length: 26 }, (_, i) => (
      <circle key={i} cx={(i * 71 + 13) % 360} cy={(i * 29 + 7) % 120} r={i % 3 ? 0.8 : 1.3} fill={STAR} opacity={0.8} />
    ))}
    {BURSTS.map((b) => (
      <g key={b.x} transform={`translate(${b.x} ${b.y})`}>
        <g className="holiday-burst" style={{ animationDelay: `${b.delay}s` }} stroke={b.color} fill={b.color} strokeLinecap="round">
          {RAYS.map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path d={`M0 ${-b.r * 0.35}V${-b.r * 0.8}`} strokeWidth={1.6} />
              <circle cy={-b.r} r={1.7} stroke="none" />
            </g>
          ))}
        </g>
      </g>
    ))}
    <circle cx={285} cy={156} r={58} fill={SUN} />
    {TOWERS.map(([x, w, h], i) => (
      <g key={x}>
        <rect x={x} y={200 - h} width={w} height={h + 20} fill={CITY[0]} />
        {Array.from({ length: Math.floor(h / 11) * 2 }, (_, k) =>
          (k * 5 + i * 3) % 4 === 0 ? null : (
            <rect key={k} x={x + 4 + (k % 2) * (w / 2 - 1)} y={206 - h + Math.floor(k / 2) * 11} width={4} height={5} fill={WINDOW} opacity={0.35 + ((k + i) % 3) * 0.25} />
          ),
        )}
      </g>
    ))}
    <path d="M0 200Q180 190 360 200V220H0Z" fill={CITY[1]} />
  </>
)
