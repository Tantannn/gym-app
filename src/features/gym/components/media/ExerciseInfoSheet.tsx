import { X } from 'lucide-react'
import { useState } from 'react'
import { REGION_LABEL, type BodyRegion } from '../../exercises/bodyRegions'
import { photoUrls, type ExerciseMedia } from '../../exercises/exerciseMedia'
import { BodyMap } from './BodyMap'

type Props = { readonly name: string; readonly media: ExerciseMedia; readonly onClose: () => void }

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

const Frame = ({ src, label }: { readonly src: string; readonly label: string }) => {
  const [failed, setFailed] = useState(false)
  return (
    <figure className="flex flex-1 flex-col gap-1">
      {failed ? (
        <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-surface-2 text-center text-xs text-muted">
          Photo unavailable offline
        </div>
      ) : (
        <img src={src} alt={label} onError={() => setFailed(true)} className="aspect-[4/3] rounded-lg bg-white object-cover" />
      )}
      <figcaption className="text-center text-xs text-muted">{label}</figcaption>
    </figure>
  )
}

/** Mount to open. Native modal dialog, like the exercise picker. */
export const ExerciseInfoSheet = ({ name, media, onClose }: Props) => {
  const frames = media.photo ? photoUrls(media.photo) : null

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal()
      }}
      onClose={onClose}
      aria-label={name}
      className="m-auto max-h-[90dvh] w-[min(36rem,100vw-1rem)] overflow-y-auto rounded-xl bg-bg p-0 text-fg backdrop:bg-black/50"
    >
      <header className="sticky top-0 flex items-center gap-2 border-b border-line bg-bg p-2">
        <h2 className="flex-1 truncate px-2 font-semibold">{name}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-11 items-center justify-center text-muted">
          <X className="size-5" aria-hidden />
        </button>
      </header>
      <div className="space-y-4 p-3">
        {frames && (
          <div className="flex gap-2">
            <Frame src={frames[0]} label="Start" />
            <Frame src={frames[1]} label="End" />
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
    </dialog>
  )
}
