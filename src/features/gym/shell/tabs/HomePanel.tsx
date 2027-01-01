import { useTranslation } from '@/core/i18n'
import { HolidayHero } from '@/features/holiday'
import { WorkoutFeed } from '../../log/history/WorkoutFeed'
import { PageHeader } from '../PageHeader'

export const HomePanel = () => {
  const { t } = useTranslation()

  return (
    <>
      <PageHeader title={t('app.nav.home')} />
      <HolidayHero greeting />
      <WorkoutFeed />
    </>
  )
}
