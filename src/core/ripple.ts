/**
 * What gets a ripple. Opt out with data-no-ripple on the element or an ancestor. A button whose hit area
 * is stretched over a card sets data-ripple-host="<selector>" to draw the ripple on that ancestor.
 */
const TARGET = 'button:not(:disabled), [role="button"], summary'
const DURATION_MS = 1000

/**
 * MUI-style ink ripple on every button, from one delegated pointerdown listener: no per-component code.
 * The ink sits in a clipping span inside the button (pointer-events: none, removed when done), so the
 * button's own overflow is untouched. Call once at startup; returns the teardown.
 */
export const initRipple = (): (() => void) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  const onPointerDown = (e: PointerEvent) => {
    if (reducedMotion.matches || e.button !== 0 || !(e.target instanceof Element)) return
    const target = e.target.closest<HTMLElement>(TARGET)
    if (!target || target.closest('[data-no-ripple]')) return
    const hostSelector = target.dataset.rippleHost
    const el = (hostSelector && target.closest<HTMLElement>(hostSelector)) || target

    const rect = el.getBoundingClientRect()
    // Big enough to cover the far corner from wherever the press landed.
    const size = 2 * Math.hypot(Math.max(e.clientX - rect.left, rect.right - e.clientX), Math.max(e.clientY - rect.top, rect.bottom - e.clientY))
    const clip = document.createElement('span')
    clip.className = 'ripple-clip'
    const ink = document.createElement('span')
    ink.className = 'ripple-ink'
    Object.assign(ink.style, {
      width: `${size}px`,
      height: `${size}px`,
      left: `${e.clientX - rect.left - size / 2}px`,
      top: `${e.clientY - rect.top - size / 2}px`,
    })
    clip.append(ink)
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
    el.append(clip)

    const anim = ink.animate(
      [
        { transform: 'scale(0)', opacity: 0.3 },
        { transform: 'scale(1)', opacity: 0 },
      ],
      { duration: DURATION_MS, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    )
    anim.onfinish = () => clip.remove()
    anim.oncancel = () => clip.remove()
  }

  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  return () => document.removeEventListener('pointerdown', onPointerDown)
}
