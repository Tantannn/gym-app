import { useEffect, useEffectEvent, type RefObject } from 'react'

const DRAG_PX = 80

/**
 * Loads more when you start a drag with `anchor` (the "Show more" area) on screen and pull up by DRAG_PX.
 * Once per gesture. The button stays as the keyboard and screen-reader path.
 */
export const useDragUpToLoadMore = (anchor: RefObject<HTMLElement | null>, enabled: boolean, onLoadMore: () => void) => {
  const loadMore = useEffectEvent(onLoadMore)

  useEffect(() => {
    if (!enabled) return
    let startY: number | null = null

    const onStart = (e: TouchEvent) => {
      const el = anchor.current
      const touch = e.touches.item(0)
      startY = el && touch && el.getBoundingClientRect().bottom <= window.innerHeight ? touch.clientY : null
    }
    const onMove = (e: TouchEvent) => {
      const touch = e.touches.item(0)
      if (startY === null || !touch || startY - touch.clientY < DRAG_PX) return
      startY = null
      loadMore()
    }
    const onEnd = () => {
      startY = null
    }

    document.addEventListener('touchstart', onStart, { passive: true })
    document.addEventListener('touchmove', onMove, { passive: true })
    document.addEventListener('touchend', onEnd, { passive: true })
    document.addEventListener('touchcancel', onEnd, { passive: true })
    return () => {
      document.removeEventListener('touchstart', onStart)
      document.removeEventListener('touchmove', onMove)
      document.removeEventListener('touchend', onEnd)
      document.removeEventListener('touchcancel', onEnd)
    }
  }, [anchor, enabled])
}
