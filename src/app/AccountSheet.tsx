import { signOut, type User } from 'firebase/auth'
import { ClipboardPaste, Link2, LogOut, Moon, Sun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { hasGoogle, linkGoogle, useAuthState } from '@/features/auth'
import { AlertSettings, DataSettings } from '@/features/gym'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { auth } from '@/core/firestore/firebase'
import { useTheme } from '@/app/useTheme'
import { RowButton } from '@/ui'
import { LanguageSelect } from './LanguageSelect'

const ROW = 'flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent'

type Props = {
  readonly onClose: () => void
  /** Opens the note import in place of this sheet. */
  readonly onImportNote: () => void
}

/** Bottom sheet replacing the todo app's sidebar: app-level settings (theme, language), alerts, data and sign out. */
export const AccountSheet = ({ onClose, onImportNote }: Props) => {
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
      <div role="dialog" aria-modal="true" aria-label={t('app.menu')} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="pb-safe absolute inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-2xl bg-surface p-2 shadow-lg">
        <p className="truncate px-3 py-2 text-sm text-muted">{auth.currentUser?.email}</p>
        <RowButton variant="plain" ref={firstRef} onClick={toggle}>
          {theme === 'dark' ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
          {theme === 'dark' ? t('app.lightMode') : t('app.darkMode')}
        </RowButton>
        <LanguageSelect className={ROW} />
        {user && !hasGoogle(user) && (
          <RowButton variant="plain" disabled={linking} onClick={() => void connectGoogle(user)}>
            <Link2 className="size-5" aria-hidden /> {linking ? t('app.connecting') : t('app.connectGoogle')}
          </RowButton>
        )}
        {linkError && (
          <p role="alert" className="px-3 py-1 text-sm text-danger">
            {linkError}
          </p>
        )}
        <RowButton variant="plain" onClick={onImportNote}>
          <ClipboardPaste className="size-5" aria-hidden /> {t('routines.importNote.open')}
        </RowButton>
        <section aria-labelledby="alerts-heading" className="space-y-2 px-3 py-3">
          <h2 id="alerts-heading" className="font-semibold">
            {t('settings.alerts')}
          </h2>
          <AlertSettings />
        </section>
        <section aria-labelledby="data-heading" className="space-y-2 px-3 py-3">
          <h2 id="data-heading" className="font-semibold">
            {t('settings.data')}
          </h2>
          <DataSettings />
        </section>
        <RowButton variant="danger" onClick={() => void signOut(auth)}>
          <LogOut className="size-5" aria-hidden /> {t('app.signOut')}
        </RowButton>
      </div>
    </div>
  )
}
