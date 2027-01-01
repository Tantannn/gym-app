import { useRef } from 'react'
import { Pressable } from '@/ui'

type Props = {
  readonly label: string
  readonly side: 'left' | 'right'
  readonly onTap: () => void
  /** true while pressed, false on release. */
  readonly onHold: (held: boolean) => void
}

/** A longer press was a hold-to-pause, not a tap. */
const TAP_MS = 250
const SIDE = { left: 'left-0 w-1/3', right: 'right-0 w-2/3' } as const

/** Invisible full-height button over one side of a story: tap to move, hold to pause. */
export const TapZone = ({ label, side, onTap, onHold }: Props) => {
  const pressedAt = useRef(0)

  const release = () => onHold(false)

  return (
    <Pressable
      focusRing="none"
      aria-label={label}
      onPointerDown={(e) => {
        pressedAt.current = e.timeStamp
        onHold(true)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        // detail 0 = keyboard or screen reader: no press to time.
        if (e.detail === 0 || e.timeStamp - pressedAt.current < TAP_MS) onTap()
      }}
      className={`absolute inset-y-0 select-none focus-visible:inset-ring-2 focus-visible:inset-ring-fg ${SIDE[side]}`}
    />
  )
}
