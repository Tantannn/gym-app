import { useState } from 'react'
import { REGION_LABEL, type BodyRegion } from '../../../exercises/bodyRegions'
import { photoUrls, type ExerciseMedia } from '../../../exercises/exerciseMedia'
import { BodyMap } from '../media/BodyMap'
import { useOfflinePhoto } from './useOfflinePhoto'

type Props = { readonly media: ExerciseMedia }

const Chips = ({ label, regions, tone }: { readonly label: string; readonly regions: readonly BodyRegion[]; readonly tone: string }) =>
  regions.length === 0 ? null : (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="w-20 text-xs text-muted">{label}</span>
      {regions.map((r) => (
        <span key={r} className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>
          {REGION_LABEL[r]}
        </span>
      ))}
    </div>
  )

const Frame = ({ url, label }: { readonly url: string; readonly label: string }) => {
  const src = useOfflinePhoto(url)
  const [failed, setFailed] = useState(false)
  return (
    <figure className="flex flex-1 flex-col gap-1">
      {failed ? (
        <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-surface-2 text-center text-xs text-muted">
          Photo not downloaded yet (connect to Wi-Fi)
        </div>
      ) : (
        <img src={src} alt={label} onError={() => setFailed(true)} className="aspect-[4/3] rounded-lg bg-white object-cover" />
      )}
      <figcaption className="text-center text-xs text-muted">{label}</figcaption>
    </figure>
  )
}

/** Start/end photos, body map and muscle chips. */
export const HowToTab = ({ media }: Props) => {
  const frames = media.photo ? photoUrls(media.photo) : null

  return (
    <div className="space-y-4">
      {frames && (
        <div className="flex gap-2">
          <Frame url={frames[0]} label="Start" />
          <Frame url={frames[1]} label="End" />
        </div>
      )}
      <BodyMap media={media} />
      <div className="space-y-2">
        <Chips label="Primary" regions={media.primary} tone="bg-accent text-white" />
        <Chips label="Secondary" regions={media.secondary} tone="bg-accent/20 text-accent" />
      </div>
      {frames && (
        <p className="text-xs text-muted">
          Photos: <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noreferrer" className="underline">free-exercise-db</a>
        </p>
      )}
    </div>
  )
}
