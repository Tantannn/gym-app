import { useSyncExternalStore, type ReactNode } from 'react'

export type ConfirmOptions = {
  readonly title: string
  readonly message?: string
  readonly confirmLabel: string
  readonly cancelLabel?: string
  /** danger = destructive action (red confirm button). */
  readonly tone?: 'danger' | 'default'
  /** Extra input between the message and the buttons (e.g. a note). It reports its own value to the caller. */
  readonly content?: ReactNode
}

type Request = { readonly options: ConfirmOptions; readonly resolve: (ok: boolean) => void }

let current: Request | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/**
 * Drop-in for window.confirm: resolves true on confirm, false on cancel/dismiss.
 * One sheet at a time; a new ask cancels the open one.
 */
export const askConfirm = (options: ConfirmOptions): Promise<boolean> =>
  new Promise((resolve) => {
    current?.resolve(false)
    current = { options, resolve }
    emit()
  })

/** Called by ConfirmHost. */
export const settleConfirm = (ok: boolean) => {
  if (!current) return
  current.resolve(ok)
  current = null
  emit()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useConfirmRequest = (): ConfirmOptions | null =>
  useSyncExternalStore(subscribe, () => current?.options ?? null)
