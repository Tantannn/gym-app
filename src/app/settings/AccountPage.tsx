import { signOut, type User } from 'firebase/auth'
import { Link2, LogOut, Mail } from 'lucide-react'
import { useState } from 'react'
import { auth } from '@/core/firestore/firebase'
import { useTranslation } from '@/core/i18n'
import { hasGoogle, linkGoogle, useAuthState } from '@/features/auth'
import { IconTile, RowButton, SettingRow, SettingsGroup, SettingsScreen } from '@/ui'

/** Who is signed in, connecting Google, and signing out. */
export const AccountPage = ({ onClose }: { readonly onClose: () => void }) => {
  const { t } = useTranslation()
  const authState = useAuthState()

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

  return (
    <SettingsScreen title={t('settings.account')} onClose={onClose}>
      <SettingsGroup title={t('settings.account')}>
        {user?.email && (
          <SettingRow as="div" icon={<IconTile icon={Mail} tone="accent" />} label={user.email} />
        )}
        {user && !hasGoogle(user) && (
          <RowButton variant="setting" disabled={linking} onClick={() => void connectGoogle(user)}>
            <IconTile icon={Link2} tone="success" /> {linking ? t('app.connecting') : t('app.connectGoogle')}
          </RowButton>
        )}
        {linkError && (
          <p role="alert" className="px-4 py-3 text-sm text-danger">
            {linkError}
          </p>
        )}
        <RowButton variant="setting" onClick={() => void signOut(auth)}>
          <IconTile icon={LogOut} tone="danger" /> <span className="text-danger">{t('app.signOut')}</span>
        </RowButton>
      </SettingsGroup>
    </SettingsScreen>
  )
}
