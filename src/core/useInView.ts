import { useEffect, useState, type RefObject } from 'react'

/**
 * Whether the element is on screen. `topInsetPx` counts the strip under a sticky header as off screen.
 * True until the first observation, so nothing flickers on mount.
 */
export const useInView = (ref: RefObject<Element | null>, topInsetPx = 0): boolean => {
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => entry && setInView(entry.isIntersecting), {
      rootMargin: `-${topInsetPx}px 0px 0px 0px`,
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, topInsetPx])
  return inView
}
