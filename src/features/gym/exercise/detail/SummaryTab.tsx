import { Trophy } from 'lucide-react'
import { useLanguage, useTranslation } from '@/core/i18n'
import { photoUrls, type ExerciseMedia } from '../exerciseMedia'
import { useOfflinePhoto } from './useOfflinePhoto'
import { personalRecords } from '../../log/recordsLogic'
import { trackFor } from '../../log/trackLogic'
import type { ExerciseRef, Workout } from '../../types'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { ExerciseChart } from '../../log/progress/ExerciseChart'
import { formatMetric } from '../../log/progress/formatMetric'

type Props = { readonly exercise: ExerciseRef; readonly media: ExerciseMedia; readonly workouts: readonly Workout[] }

const formatDate = (time: number, lang: string) =>
  new Date(time).toLocaleDateString(lang, { month: 'short', day: 'numeric', year: 'numeric' })

const SummaryPhoto = ({ url }: { readonly url: string }) => {
  const src = useOfflinePhoto(url)

  return <img src={src} alt="" className="aspect-[4/3] w-full rounded-2xl bg-white object-cover" />
}

/** Photo + muscles, progress chart, all-time records. */
export const SummaryTab = ({ exercise, media, workouts }: Props) => {
  const { t } = useTranslation()
  const lang = useLanguage()
  const { unit } = useWeightPrefs()

  const records = personalRecords(workouts, exercise, trackFor(exercise.exerciseId))
  const muscles = media.primary.map((r) => t(`picker.region.${r}`)).join(', ')

  return (
    <div className="space-y-6">
      {media.photo && <SummaryPhoto url={photoUrls(media.photo)[0]} />}
      {muscles && (
        <p className="text-muted">
          {t('progress.primaryLabel')} <span className="text-fg">{muscles}</span>
        </p>
      )}

      <section aria-labelledby="summary-chart-heading" className="space-y-3">
        <h3 id="summary-chart-heading" className="text-lg font-semibold">
          {t('progress.progress')}
        </h3>
        <ExerciseChart workouts={workouts} exercise={exercise} />
      </section>

      <section aria-labelledby="records-heading" className="space-y-2">
        <h3 id="records-heading" className="flex items-center gap-2 text-lg font-semibold">
          <Trophy className="size-5 fill-current text-gold" aria-hidden />
          {t('progress.personalRecords')}
        </h3>
        {records.length === 0 ? (
          <p className="text-muted">{t('progress.noRecordsYet')}</p>
        ) : (
          <dl className="divide-y divide-line rounded-2xl bg-surface">
            {records.map((r) => (
              <div key={r.name} className="flex items-center gap-3 px-4 py-3">
                <dt className="flex-1">
                  {t(`progress.record.${r.name}`)}
                  <span className="block text-xs text-muted">{formatDate(r.time, lang)}</span>
                </dt>
                <dd className="font-semibold tabular-nums">{formatMetric(r.kind, r.value, unit)}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </div>
  )
}
