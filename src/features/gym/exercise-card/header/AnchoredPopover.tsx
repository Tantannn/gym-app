import { useId, useRef, type ReactNode } from 'react'
import { place } from '@/ui'

/** Spread on a button inside the popover to close it on click (native popover target action). */
export type CloseProps = { readonly popoverTarget: string; readonly popoverTargetAction: 'hide' }

type Props = {
  readonly label: string
  readonly trigger: ReactNode
  readonly triggerClassName: string
  readonly children: (closeProps: CloseProps) => ReactNode
}

/**
 * Native popover: top layer, Escape and light dismiss come from the platform. Opens below the trigger,
 * right-aligned, clamped into the screen (a trigger near the left edge used to push it off-screen).
 */
export const AnchoredPopover = ({ label, trigger, triggerClassName, children }: Props) => {
  const id = useId()

  const anchor = useRef<DOMRect | null>(null)

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={label}
        onClick={(e) => {
          anchor.current = e.currentTarget.getBoundingClientRect()
        }}
        className={triggerClassName}
      >
        {trigger}
      </button>
      <div
        id={id}
        popover="auto"
        // Placed once open (only then does it have a size); hidden until then so it never flashes elsewhere.
        onBeforeToggle={(e) => {
          if (e.newState === 'open') e.currentTarget.style.visibility = 'hidden'
        }}
        onToggle={(e) => {
          const el = e.currentTarget
          const a = anchor.current
          if (e.newState !== 'open') return
          if (a) place(el, a.right - el.offsetWidth, a.bottom + 4)
          el.style.visibility = ''
        }}
        className="fixed inset-auto m-0 min-w-44 rounded-xl border border-line bg-surface p-1 text-fg shadow-lg"
      >
        {children({ popoverTarget: id, popoverTargetAction: 'hide' })}
      </div>
    </>
  )
}
