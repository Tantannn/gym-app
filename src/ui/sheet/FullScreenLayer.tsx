import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useBackHandler } from '@/core/backButton'

type Props = {
  readonly label: string
  /** Omit to ignore Escape (e.g. while editing, where popovers also use Escape). */
  readonly onEscape?: () => void
  /** Every other key pressed anywhere in the layer. */
  readonly onKeyDown?: (e: KeyboardEvent) => void
  readonly children: ReactNode
}

/**
 * Full-screen page over the app. Not a native modal <dialog> on purpose: that would make the
 * askConfirm bottom sheet (portaled to body) inert. Later layers stack on top by DOM order.
 */
export const FullScreenLayer = ({ label, onEscape, onKeyDown, children }: Props) => {
  // Android back does what Escape does; without onEscape the content handles back itself.
  useBackHandler(() => onEscape?.(), onEscape !== undefined)

  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const opener = document.activeElement
    ref.current?.focus()
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return onKeyDown?.(e)
        // An open native popover takes this Escape; the page stays.
        if (!onEscape || document.querySelector(':popover-open')) return
        // Portals bubble through the React tree: don't also close the layer underneath.
        e.stopPropagation()
        onEscape()
      }}
      className="pt-safe pb-safe fixed inset-0 z-40 overflow-y-auto bg-bg text-fg outline-none"
    >
      {children}
    </div>,
    document.body,
  )
}
