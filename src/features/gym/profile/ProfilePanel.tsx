import { Settings } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { avatarUrl, useAuthState } from '@/features/auth'
import { useWorkouts } from '../data/useGymData'
import { WorkoutFeed } from '../log/history/WorkoutFeed'
import { ProgressSection } from '../log/progress/ProgressSection'
import { HEADER_ACTION, PageHeader } from '../shell/PageHeader'
import { AlertSettings } from './AlertSettings'
import { DataSettings } from './DataSettings'
import { MonthReportLink } from './report/MonthReportLink'
import { WeightSettings } from './WeightSettings'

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
          <button type="button" onClick={onSettings} aria-label={t('settings.title')} className={HEADER_ACTION}>
            <Settings className="size-6" aria-hidden />
          </button>
        }
      />
      <div className="flex items-center gap-5 py-3">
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
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{name}</p>
          <dl>
            <dt className="text-sm text-muted">{t('settings.workouts')}</dt>
            <dd className="text-lg tabular-nums">{workouts.data?.length ?? '–'}</dd>
          </dl>
        </div>
      </div>

      <div className="mb-4">
        <MonthReportLink onOpen={onOpenReport} />
      </div>

      {workouts.isPending && <p className="text-muted">{t('common.loading')}</p>}
      {workouts.isError && (
        <p role="alert" className="text-danger">
          {t('settings.statsError', { message: workouts.error.message })}
        </p>
      )}
      {workouts.data?.length === 0 && <p className="py-6 text-center text-muted">{t('settings.statsEmpty')}</p>}
      {workouts.data && <ProgressSection workouts={workouts.data} />}

      <section aria-labelledby="units-heading" className="mt-6 space-y-3">
        <h2 id="units-heading" className="text-xl font-semibold">
          {t('settings.units')}
        </h2>
        <div className="rounded-xl bg-surface p-4">
          <WeightSettings />
        </div>
      </section>

      <section aria-labelledby="alerts-heading" className="mt-6 space-y-3">
        <h2 id="alerts-heading" className="text-xl font-semibold">
          {t('settings.alerts')}
        </h2>
        <div className="rounded-xl bg-surface p-4">
          <AlertSettings />
        </div>
      </section>

      <section aria-labelledby="data-heading" className="mt-6 space-y-3">
        <h2 id="data-heading" className="text-xl font-semibold">
          {t('settings.data')}
        </h2>
        <div className="rounded-xl bg-surface p-4">
          <DataSettings />
        </div>
      </section>

      <section aria-labelledby="workouts-heading" className="mt-6">
        <h2 id="workouts-heading" className="text-xl font-semibold">
          {t('settings.workouts')}
        </h2>
        <WorkoutFeed />
      </section>
    </>
  )
}
