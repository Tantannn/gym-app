import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useTranslation } from '@/core/i18n'
import { Pressable } from '@/ui'

const REVEAL_PX = 88
/** Movement before we decide between "swipe" and "scroll". */
const INTENT_PX = 10

type Drag = { readonly id: number; readonly x0: number; readonly y0: number; readonly base: number; active: boolean }
type Props = { readonly onDelete: () => void; readonly children: ReactNode }

/**
 * Swipe left to reveal Delete; tap it to delete, swipe back or tap the row to close.
 * Hand-rolled instead of a drag library: touch-action pan-y leaves vertical scrolling to the browser
 * (it cancels our pointer when it scrolls), and we only take over once the move is clearly sideways.
 * The row moves via direct style writes, not React state, so dragging doesn't re-render per frame.
 */
export const SwipeReveal = ({ onDelete, children }: Props) => {
  const { t } = useTranslation()

  const rowRef = useRef<HTMLDivElement>(null)
  const deleteRef = useRef<HTMLButtonElement>(null)
  const drag = useRef<Drag | null>(null)
  const swallowClick = useRef(false)

  const [open, setOpen] = useState(false)

  const place = (x: number, animate: boolean) => {
    const row = rowRef.current
    if (!row) return
    row.style.transition = animate ? 'transform 180ms ease-out' : 'none'
    row.style.transform = x === 0 ? '' : `translateX(${x}px)`
    // Hidden at rest so the red can't bleed through the rounded corners.
    if (deleteRef.current) deleteRef.current.style.visibility = x === 0 && !animate ? '' : 'visible'
  }

  const settle = (nextOpen: boolean) => {
    setOpen(nextOpen)
    place(nextOpen ? -REVEAL_PX : 0, true)
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // A swipe doesn't always produce a click; never let its flag eat the next real tap.
    swallowClick.current = false
    if (e.pointerType === 'mouse') return // desktop has the hover X and the set menu
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, base: open ? -REVEAL_PX : 0, active: false }
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x0
    const dy = e.clientY - d.y0
    if (!d.active) {
      if (Math.abs(dy) > INTENT_PX && Math.abs(dy) >= Math.abs(dx)) {
        drag.current = null // a scroll: hands off
        return
      }
      if (Math.abs(dx) < INTENT_PX) return
      d.active = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    place(Math.min(0, Math.max(-REVEAL_PX * 1.3, d.base + dx)), false)
  }

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (!d?.active) return
    swallowClick.current = true
    settle(d.base + (e.clientX - d.x0) < -REVEAL_PX / 2)
  }

  return (
    <div className="relative overflow-hidden rounded-lg">
      <Pressable
        ref={deleteRef}
        onClick={() => {
          // Close first: rows keyed by position would hand the open state to the next row.
          setOpen(false)
          place(0, false)
          onDelete()
        }}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        className="invisible absolute inset-y-0 right-0 flex items-center justify-center bg-danger px-6 text-sm font-medium text-white"
      >
        {t('common.delete')}
      </Pressable>
      <div
        ref={rowRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onTransitionEnd={(e) => {
          // Closed and settled: hide the red again.
          if (e.target === e.currentTarget && !e.currentTarget.style.transform && deleteRef.current) deleteRef.current.style.visibility = ''
        }}
        onClickCapture={(e) => {
          // The click after a swipe, or a tap on an open row, only closes it.
          if (!swallowClick.current && !open) return
          swallowClick.current = false
          e.preventDefault()
          e.stopPropagation()
          if (open) settle(false)
        }}
        className="relative touch-pan-y bg-bg"
      >
        {children}
      </div>
    </div>
  )
}
