import { useState } from 'react'
import { photoUrls, type ExerciseMedia } from '../../exercises/exerciseMedia'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

type Props = { readonly name: string; readonly media: ExerciseMedia }

/** Start-position photo; initials when there is no photo or it fails to load (offline, never cached). */
export const ExerciseThumb = ({ name, media }: Props) => {
  const [failed, setFailed] = useState(false)

  if (!media.photo || failed) {
    return (
      <span aria-hidden className="flex size-full items-center justify-center bg-accent/15 text-xs font-bold text-accent">
        {initials(name)}
      </span>
    )
  }
  return (
    <img
      src={photoUrls(media.photo)[0]}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="size-full bg-white object-cover"
    />
  )
}
