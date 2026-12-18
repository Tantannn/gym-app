import { REGION_LABEL, type BodyRegion } from '../bodyRegions'
import { HEAT_STEPS } from '../muscleLogic'
import type { ExerciseMedia } from '../exerciseMedia'
import { BACK_POLYGONS, FRONT_POLYGONS, type BodyPolygon } from './bodyMapPolygons'

type Size = 'sm' | 'md'
type Fill = (region: BodyRegion | null) => string

type FigureProps = {
  readonly polygons: readonly BodyPolygon[]
  readonly label: string
  readonly fill: Fill
  readonly size: Size
}

const Figure = ({ polygons, label, fill, size }: FigureProps) => (
  <figure className="flex flex-1 flex-col items-center gap-1">
    <svg viewBox="0 0 100 200" aria-hidden className={size === 'sm' ? 'h-14 w-auto' : 'h-56 w-auto'}>
      {polygons.map((p, i) => p.points.map((points, j) => <polygon key={`${i}-${j}`} points={points} className={fill(p.region)} />))}
    </svg>
    {size === 'md' && <figcaption className="text-xs text-muted">{label}</figcaption>}
  </figure>
)

const Pair = ({ fill, size, label }: { readonly fill: Fill; readonly size: Size; readonly label: string }) => (
  <div role="img" aria-label={label} className={`flex justify-center ${size === 'sm' ? 'gap-1' : 'gap-4'}`}>
    <Figure polygons={FRONT_POLYGONS} label="Front" fill={fill} size={size} />
    <Figure polygons={BACK_POLYGONS} label="Back" fill={fill} size={size} />
  </div>
)

const names = (rs: readonly BodyRegion[]) => rs.map((r) => REGION_LABEL[r]).join(', ')

const describe = (media: ExerciseMedia) => {
  if (media.primary.length === 0) return 'No muscle data'
  return `Muscles worked. Primary: ${names(media.primary)}.${media.secondary.length ? ` Secondary: ${names(media.secondary)}.` : ''}`
}

type Props = {
  readonly media: ExerciseMedia
  /** sm: tiny front/back pair without captions, for stat headers. */
  readonly size?: Size
}

/** Front and back silhouettes; primary muscles in accent, secondary lighter. */
export const BodyMap = ({ media, size = 'md' }: Props) => {
  const fill: Fill = (region) => {
    if (region && media.primary.includes(region)) return 'fill-accent'
    if (region && media.secondary.includes(region)) return 'fill-accent/40'
    return 'fill-line'
  }
  return <Pair fill={fill} size={size} label={describe(media)} />
}

/** Index = heat level from heatLevels (0 = untrained). Static classes so Tailwind keeps them. */
const HEAT_FILL = ['fill-line', 'fill-accent/25', 'fill-accent/45', 'fill-accent/65', 'fill-accent/85', 'fill-accent'] as const

/** "3–5" up to the next step; the last step is open-ended ("12+"). */
const legendRange = (step: number, next: number | undefined) => (next === undefined ? `${step}+` : `${step}–${next - 1}`)

/** What each shade means, in sets per week per muscle. */
export const HeatLegend = () => (
  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-muted">
    <span>Sets/week:</span>
    {HEAT_STEPS.map((step, i) => (
      <span key={step} className="flex items-center gap-1 tabular-nums">
        <svg aria-hidden viewBox="0 0 10 10" className="size-2.5">
          <circle cx="5" cy="5" r="5" className={HEAT_FILL[i + 1]} />
        </svg>
        {legendRange(step, HEAT_STEPS[i + 1])}
      </span>
    ))}
  </div>
)

type HeatProps = {
  /** From heatLevels: 1..HEAT_LEVELS per trained muscle. */
  readonly heat: ReadonlyMap<BodyRegion, number>
  readonly size?: Size
}

/** Front and back silhouettes shaded by how much work each muscle got: darker = more sets. */
export const HeatBodyMap = ({ heat, size = 'md' }: HeatProps) => {
  const ranked = [...heat].sort((a, b) => b[1] - a[1]).map(([r]) => r)
  const label = ranked.length ? `Muscles trained, most first: ${names(ranked)}.` : 'No muscles trained'
  return <Pair fill={(region) => HEAT_FILL[(region && heat.get(region)) || 0] ?? HEAT_FILL[0]} size={size} label={label} />
}
