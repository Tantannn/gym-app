import { signOut, type User } from 'firebase/auth'
import { Link2, LogOut, Moon, Sun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { hasGoogle, linkGoogle, useAuthState } from '@/features/auth'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { auth } from '@/core/firestore/firebase'
import { useTheme } from '@/core/useTheme'
import { LanguageSelect } from './LanguageSelect'

const ROW = 'flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent'

/** Bottom sheet replacing the todo app's sidebar: app-level settings (theme, language) and sign out. */
export const AccountSheet = ({ onClose }: { readonly onClose: () => void }) => {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const authState = useAuthState()
  useBackHandler(onClose)

  const firstRef = useRef<HTMLButtonElement>(null)

  const [linking, setLinking] = useState(false)
  const [linkError, setLinkError] = useState<string | null>(null)

  const user = authState.status === 'signedIn' ? authState.user : null

  const connectGoogle = async (u: User) => {
    setLinking(true)
    setLinkError(null)
    const result = await linkGoogle(u)
    setLinking(false)
    if (!result.ok && !result.cancelled) setLinkError(result.message)
  }

  useEffect(() => {
    const opener = document.activeElement
    firstRef.current?.focus()
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-30">
      <button type="button" aria-label={t('app.closeMenu')} onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div role="dialog" aria-modal="true" aria-label={t('app.menu')} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="pb-safe absolute inset-x-0 bottom-0 rounded-t-2xl bg-surface p-2 shadow-lg">
        <p className="truncate px-3 py-2 text-sm text-muted">{auth.currentUser?.email}</p>
        <button ref={firstRef} type="button" onClick={toggle} className={ROW}>
          {theme === 'dark' ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
          {theme === 'dark' ? t('app.lightMode') : t('app.darkMode')}
        </button>
        <LanguageSelect className={ROW} />
        {user && !hasGoogle(user) && (
          <button type="button" disabled={linking} onClick={() => void connectGoogle(user)} className={`${ROW} disabled:opacity-60`}>
            <Link2 className="size-5" aria-hidden /> {linking ? t('app.connecting') : t('app.connectGoogle')}
          </button>
        )}
        {linkError && (
          <p role="alert" className="px-3 py-1 text-sm text-danger">
            {linkError}
          </p>
        )}
        <button type="button" onClick={() => void signOut(auth)} className={`${ROW} text-danger`}>
          <LogOut className="size-5" aria-hidden /> {t('app.signOut')}
        </button>
      </div>
    </div>
  )
}
