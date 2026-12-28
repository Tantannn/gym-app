import { useTranslation } from '@/core/i18n'
import { WorkoutFeed } from '../../log/history/WorkoutFeed'
import { PageHeader } from '../PageHeader'

export const HomePanel = () => {
  const { t } = useTranslation()

  return (
    <>
      <PageHeader title={t('app.nav.home')} />
      <WorkoutFeed />
    </>
  )
}
