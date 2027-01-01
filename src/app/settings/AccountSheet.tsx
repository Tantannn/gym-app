import { signOut, type User } from 'firebase/auth'
import { ClipboardPaste, Link2, LogOut, Moon, PartyPopper, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { hasGoogle, linkGoogle, useAuthState } from '@/features/auth'
import { AlertSettings, DataSettings, PastRecaps } from '@/features/gym'
import { HolidayPreview, setHolidayThemes, useHolidayThemesOn } from '@/features/holiday'
import { useBackHandler } from '@/core/backButton'
import { APP_VERSION_LABEL } from '@/core/appVersion'
import { useTranslation } from '@/core/i18n'
import { auth } from '@/core/firestore/firebase'
import { useTheme } from '@/app/useTheme'
import { UpdateRow } from '@/core/update/UpdateRow'
import { IconButton, IconTile, Pressable, RowButton, SettingsGroup, Switch } from '@/ui'
import { LanguageSelect } from './LanguageSelect'

type Props = {
  readonly onClose: () => void
  /** Opens the note import in place of this sheet. */
  readonly onImportNote: () => void
}

/** Settings as a bottom sheet: appearance, alerts, data, then sign out. The header stays put while the rest scrolls. */
export const AccountSheet = ({ onClose, onImportNote }: Props) => {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const holidayThemesOn = useHolidayThemesOn()
  const authState = useAuthState()
  useBackHandler(onClose)

  const sheetRef = useRef<HTMLDivElement>(null)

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
    sheetRef.current?.focus()
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-30">
      <Pressable aria-label={t('app.closeMenu')} onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('settings.title')}
        tabIndex={-1}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[90dvh] max-w-lg flex-col rounded-t-3xl border-t border-line bg-bg shadow-lg outline-none"
      >
        <header className="flex shrink-0 items-center gap-3 py-3 pr-3 pl-5">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold">{t('settings.title')}</h1>
            <p className="truncate text-sm text-muted">{auth.currentUser?.email}</p>
          </div>
          <IconButton onClick={onClose} aria-label={t('app.closeMenu')}>
            <X className="size-6" aria-hidden />
          </IconButton>
        </header>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pt-1">
          <UpdateRow />

          <SettingsGroup title={t('settings.appearance')}>
            <Switch icon={<IconTile icon={Moon} tone="purple" />} label={t('app.darkMode')} checked={theme === 'dark'} onChange={toggle} />
            <Switch
              icon={<IconTile icon={PartyPopper} tone="fire" />}
              label={t('holiday.themes')}
              checked={holidayThemesOn}
              onChange={setHolidayThemes}
            />
            <HolidayPreview />
            <LanguageSelect />
          </SettingsGroup>

          <SettingsGroup title={t('settings.alerts')}>
            <AlertSettings />
          </SettingsGroup>

          <SettingsGroup title={t('settings.data')}>
            <PastRecaps />
            <RowButton variant="setting" onClick={onImportNote}>
              <IconTile icon={ClipboardPaste} tone="gold" /> {t('routines.importNote.open')}
            </RowButton>
            {user && !hasGoogle(user) && (
              <RowButton variant="setting" disabled={linking} onClick={() => void connectGoogle(user)}>
                <IconTile icon={Link2} tone="accent" /> {linking ? t('app.connecting') : t('app.connectGoogle')}
              </RowButton>
            )}
            {linkError && (
              <p role="alert" className="px-4 py-3 text-sm text-danger">
                {linkError}
              </p>
            )}
            <DataSettings />
          </SettingsGroup>

          <div className="overflow-hidden rounded-2xl bg-surface">
            <RowButton variant="setting" onClick={() => void signOut(auth)}>
              <IconTile icon={LogOut} tone="danger" /> <span className="text-danger">{t('app.signOut')}</span>
            </RowButton>
          </div>

          <div className="pb-safe">
            <p className="pb-6 text-center text-xs text-muted">{t('settings.dataSync.version', { version: APP_VERSION_LABEL })}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
