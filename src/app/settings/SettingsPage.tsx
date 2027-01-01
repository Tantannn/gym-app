import { Bell, ClipboardPaste, Dumbbell, FolderSync, Moon, Ruler, User } from 'lucide-react'
import { useState } from 'react'
import { APP_VERSION_LABEL } from '@/core/appVersion'
import { assertNever } from '@/core/assertNever'
import { useTranslation } from '@/core/i18n'
import { UpdateRow } from '@/core/update/UpdateRow'
import { AlertSettings, DataSettings, PastRecaps, UnitRows, WorkoutSettings } from '@/features/gym'
import { IconTile, NavRow, RowButton, SettingsGroup, SettingsScreen } from '@/ui'
import { AccountPage } from './AccountPage'
import { AppearancePage } from './AppearancePage'
import { LanguageSelect } from './LanguageSelect'

type PageId = 'account' | 'alerts' | 'workouts' | 'units' | 'appearance' | 'data'

/** The page opened from the list; it stacks on top of it, so back returns to the list. */
const SubPage = ({ page, onClose }: { readonly page: PageId; readonly onClose: () => void }) => {
  const { t } = useTranslation()

  switch (page) {
    case 'account':
      return <AccountPage onClose={onClose} />
    case 'appearance':
      return <AppearancePage onClose={onClose} />
    case 'workouts':
      return <WorkoutSettings onClose={onClose} />
    case 'alerts':
      return (
        <SettingsScreen title={t('settings.alerts')} onClose={onClose}>
          <SettingsGroup title={t('settings.alerts')}>
            <AlertSettings />
          </SettingsGroup>
        </SettingsScreen>
      )
    case 'units':
      return (
        <SettingsScreen title={t('settings.units')} onClose={onClose}>
          <SettingsGroup title={t('settings.units')}>
            <UnitRows />
          </SettingsGroup>
        </SettingsScreen>
      )
    case 'data':
      return (
        <SettingsScreen title={t('settings.exportImport')} onClose={onClose}>
          <SettingsGroup title={t('settings.data')}>
            <DataSettings />
          </SettingsGroup>
        </SettingsScreen>
      )
    default:
      return assertNever(page)
  }
}

type Props = {
  readonly onClose: () => void
  /** Opens the note import in place of this page. */
  readonly onImportNote: () => void
}

/** Settings: a short list of categories, each opening its own page. */
export const SettingsPage = ({ onClose, onImportNote }: Props) => {
  const { t } = useTranslation()

  const [page, setPage] = useState<PageId | null>(null)

  return (
    <SettingsScreen title={t('settings.title')} onClose={onClose}>
      <UpdateRow />
      <SettingsGroup title={t('settings.account')}>
        <NavRow icon={<IconTile icon={User} tone="accent" />} label={t('settings.account')} onClick={() => setPage('account')} />
        <NavRow icon={<IconTile icon={Bell} tone="danger" />} label={t('settings.alerts')} onClick={() => setPage('alerts')} />
      </SettingsGroup>
      <SettingsGroup title={t('settings.preferences')}>
        <NavRow icon={<IconTile icon={Dumbbell} tone="fire" />} label={t('settings.workouts')} onClick={() => setPage('workouts')} />
        <NavRow icon={<IconTile icon={Ruler} tone="success" />} label={t('settings.units')} onClick={() => setPage('units')} />
        <LanguageSelect />
        <NavRow icon={<IconTile icon={Moon} tone="purple" />} label={t('settings.appearance')} onClick={() => setPage('appearance')} />
      </SettingsGroup>
      <SettingsGroup title={t('settings.data')}>
        <NavRow icon={<IconTile icon={FolderSync} tone="accent" />} label={t('settings.exportImport')} onClick={() => setPage('data')} />
        <RowButton variant="setting" onClick={onImportNote}>
          <IconTile icon={ClipboardPaste} tone="gold" /> {t('routines.importNote.open')}
        </RowButton>
        <PastRecaps />
      </SettingsGroup>
      <p className="text-center text-xs text-muted">{t('settings.dataSync.version', { version: APP_VERSION_LABEL })}</p>
      {page && <SubPage page={page} onClose={() => setPage(null)} />}
    </SettingsScreen>
  )
}
