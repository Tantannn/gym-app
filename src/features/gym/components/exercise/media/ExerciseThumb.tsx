import { useState } from 'react'
import { photoUrls, thumbPath, type ExerciseMedia } from '../../../exercises/exerciseMedia'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

type Props = { readonly name: string; readonly media: ExerciseMedia }

/** Bundled thumbnail, else the CDN photo (dataset newer than the bundle), else initials. */
export const ExerciseThumb = ({ name, media }: Props) => {
  // 0 = bundled thumbnail, 1 = CDN photo, 2 = both failed.
  const [attempt, setAttempt] = useState(0)

  if (!media.photo || attempt > 1) {
    return (
      <span aria-hidden className="flex size-full items-center justify-center bg-accent/15 text-xs font-bold text-accent">
        {initials(name)}
      </span>
    )
  }
  return (
    <img
      src={attempt === 0 ? `/${thumbPath(media.photo)}` : photoUrls(media.photo)[0]}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setAttempt((a) => a + 1)}
      className="size-full bg-white object-cover"
    />
  )
}
