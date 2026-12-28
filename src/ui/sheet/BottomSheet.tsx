import type { ReactNode } from 'react'
import { Drawer } from 'vaul'

type Props = {
  readonly children: ReactNode
  /** Layout only (padding, flex, max height). */
  readonly className?: string
}

/** Backdrop, panel and grab handle of a bottom sheet. Goes inside Drawer.Root; the caller renders Drawer.Title. */
export const BottomSheet = ({ children, className = '' }: Props) => (
  <Drawer.Portal>
    <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60" />
    <Drawer.Content
      className={`pb-safe fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-3xl bg-surface pt-3 text-fg outline-none ${className}`}
    >
      <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" aria-hidden />
      {children}
    </Drawer.Content>
  </Drawer.Portal>
)
