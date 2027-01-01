import { useEffect, useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { Button } from '@/ui'
import { ensureNotificationPermission, notificationAccess, type NotificationAccess } from '../notifications'

/** Re-checked when the app comes back to the front: the user may have changed it in Android settings. */
const useNotificationAccess = () => {
  const [access, setAccess] = useState<NotificationAccess | null>(null)
  useEffect(() => {
    const check = () => void notificationAccess().then(setAccess)
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])
  return [access, setAccess] as const
}

/** Without permission nothing alerts and the workout notification never shows: say so instead of failing silently. */
export const AccessNotice = () => {
  const { t } = useTranslation()
  const [access, setAccess] = useNotificationAccess()

  if (access === 'ask')
    return (
      <div className="p-4">
        <Button
          variant="primary"
          onClick={() => void ensureNotificationPermission().then(() => notificationAccess().then(setAccess))}
          className="w-full text-sm"
        >
          {t('settings.alert.allow')}
        </Button>
      </div>
    )
  if (access === 'denied')
    return (
      <p role="alert" className="bg-danger/15 px-4 py-3 text-sm text-danger">
        {t('settings.alert.blocked')}
      </p>
    )
  return null
}
