import { signOut } from 'firebase/auth'
import { LogOut, Moon, Sun } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useBackHandler } from '@/core/backButton'
import { auth } from '@/core/firestore/firebase'
import { useTheme } from '@/core/useTheme'

const ROW = 'flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent'

/** Bottom sheet replacing the todo app's sidebar: the only app-level actions are theme and sign out. */
export const AccountSheet = ({ onClose }: { readonly onClose: () => void }) => {
  const { theme, toggle } = useTheme()
  const firstRef = useRef<HTMLButtonElement>(null)
  useBackHandler(onClose)

  useEffect(() => {
    const opener = document.activeElement
    firstRef.current?.focus()
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-30" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" aria-label="Close menu" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div role="dialog" aria-modal="true" aria-label="Menu" className="pb-safe absolute inset-x-0 bottom-0 rounded-t-2xl bg-surface p-2 shadow-lg">
        <p className="truncate px-3 py-2 text-sm text-muted">{auth.currentUser?.email}</p>
        <button ref={firstRef} type="button" onClick={toggle} className={ROW}>
          {theme === 'dark' ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
        <button type="button" onClick={() => void signOut(auth)} className={`${ROW} text-danger`}>
          <LogOut className="size-5" aria-hidden /> Sign out
        </button>
      </div>
    </div>
  )
}
