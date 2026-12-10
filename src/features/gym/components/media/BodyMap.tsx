import { REGION_LABEL, type BodyRegion } from '../../exercises/bodyRegions'
import type { ExerciseMedia } from '../../exercises/exerciseMedia'
import { BACK_POLYGONS, FRONT_POLYGONS, type BodyPolygon } from './bodyMapPolygons'

type Props = {
  readonly media: ExerciseMedia
  /** sm: tiny front/back pair without captions, for stat headers. */
  readonly size?: 'sm' | 'md'
}

const fillFor = (region: BodyRegion | null, media: ExerciseMedia) => {
  if (region && media.primary.includes(region)) return 'fill-accent'
  if (region && media.secondary.includes(region)) return 'fill-accent/40'
  return 'fill-line'
}

type FigureProps = {
  readonly polygons: readonly BodyPolygon[]
  readonly label: string
  readonly media: ExerciseMedia
  readonly size: 'sm' | 'md'
}

const Figure = ({ polygons, label, media, size }: FigureProps) => (
  <figure className="flex flex-1 flex-col items-center gap-1">
    <svg viewBox="0 0 100 200" aria-hidden className={size === 'sm' ? 'h-14 w-auto' : 'h-56 w-auto'}>
      {polygons.map((p, i) => p.points.map((points, j) => <polygon key={`${i}-${j}`} points={points} className={fillFor(p.region, media)} />))}
    </svg>
    {size === 'md' && <figcaption className="text-xs text-muted">{label}</figcaption>}
  </figure>
)

const describe = (media: ExerciseMedia) => {
  const names = (rs: readonly BodyRegion[]) => rs.map((r) => REGION_LABEL[r]).join(', ')
  if (media.primary.length === 0) return 'No muscle data'
  return `Muscles worked. Primary: ${names(media.primary)}.${media.secondary.length ? ` Secondary: ${names(media.secondary)}.` : ''}`
}

/** Front and back silhouettes; primary muscles in accent, secondary lighter. */
export const BodyMap = ({ media, size = 'md' }: Props) => (
  <div role="img" aria-label={describe(media)} className={`flex justify-center ${size === 'sm' ? 'gap-1' : 'gap-4'}`}>
    <Figure polygons={FRONT_POLYGONS} label="Front" media={media} size={size} />
    <Figure polygons={BACK_POLYGONS} label="Back" media={media} size={size} />
  </div>
)
