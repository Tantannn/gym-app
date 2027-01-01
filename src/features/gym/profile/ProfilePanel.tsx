import { Settings } from 'lucide-react'
import { formatNumber, useTranslation } from '@/core/i18n'
import { avatarUrl, useAuthState } from '@/features/auth'
import { HolidayAvatar, HolidayHero } from '@/features/holiday'
import { IconButton } from '@/ui'
import { useWorkouts } from '../data/useGymData'
import { BodyWeightSection } from '../log/body-weight/BodyWeightSection'
import { WorkoutFeed } from '../log/history/WorkoutFeed'
import { ProgressSection } from '../log/progress/ProgressSection'
import { PageHeader } from '../shell/PageHeader'
import { YearRecapLink } from './recap/YearRecapLink'
import { MonthReportLink } from './report/MonthReportLink'

type Props = { readonly onSettings: () => void; readonly onOpenReport: (month: string) => void }

/** Who you are, how much you've trained, and the charts. */
export const ProfilePanel = ({ onSettings, onOpenReport }: Props) => {
  const { t } = useTranslation()
  const auth = useAuthState()
  const workouts = useWorkouts()

  const user = auth.status === 'signedIn' ? auth.user : null
  const name = user?.displayName || user?.email?.split('@')[0] || t('settings.you')
  const photo = user && avatarUrl(user)

  return (
    <>
      <PageHeader
        title={name}
        actions={
          <IconButton onClick={onSettings} aria-label={t('settings.title')}>
            <Settings className="size-6" aria-hidden />
          </IconButton>
        }
      />
      <HolidayHero>
        <div className="flex items-center gap-5 pt-6 pb-3">
          <HolidayAvatar>
            {photo ? (
              // Google photo URLs can refuse requests that carry a referrer.
              <img src={photo} alt="" referrerPolicy="no-referrer" className="size-20 shrink-0 rounded-full object-cover" />
            ) : (
              <span
                aria-hidden
                className="flex size-20 shrink-0 items-center justify-center rounded-full bg-accent/15 text-3xl font-bold text-accent"
              >
                {name.charAt(0).toUpperCase()}
              </span>
            )}
          </HolidayAvatar>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{name}</p>
            <dl>
              <dt className="text-sm text-muted">{t('settings.workouts')}</dt>
              <dd className="text-lg tabular-nums">{workouts.data ? formatNumber(workouts.data.length) : '–'}</dd>
            </dl>
          </div>
        </div>
      </HolidayHero>

      <div className="mb-4 space-y-2">
        {workouts.data && <YearRecapLink workouts={workouts.data} />}
        <MonthReportLink onOpen={onOpenReport} />
      </div>

      <BodyWeightSection />

      {workouts.isPending && <p className="text-muted">{t('common.loading')}</p>}
      {workouts.isError && (
        <p role="alert" className="text-danger">
          {t('settings.statsError', { message: workouts.error.message })}
        </p>
      )}
      {workouts.data?.length === 0 && <p className="py-6 text-center text-muted">{t('settings.statsEmpty')}</p>}
      {workouts.data && <ProgressSection workouts={workouts.data} />}

      <section aria-labelledby="workouts-heading" className="mt-6">
        <h2 id="workouts-heading" className="text-xl font-semibold">
          {t('settings.workouts')}
        </h2>
        <WorkoutFeed />
      </section>
    </>
  )
}
