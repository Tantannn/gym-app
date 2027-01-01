import { ChevronDown } from 'lucide-react'
import { useRef, type ComponentProps } from 'react'
import { useTranslation } from '@/core/i18n'
import { useInView } from '@/core/useInView'
import { Button, IconButton } from '@/ui'
import { BodyMap } from '../../exercise/media/BodyMap'
import { useCombinedMedia } from '../../exercise/media/useWorkoutMuscles'
import { formatMetric } from '../../log/chart/formatMetric'
import { useWeightPrefs } from '../../weight/weightPrefs'
import type { ActiveSession } from '../../types'
import { ClockButton } from '../clock/ClockButton'
import { sessionStats } from '../sessionLogic'
import { WorkoutClock } from '../clock/WorkoutClock'

/** Sticky header height (py-2 + 44px buttons + border): the stats row counts as hidden once under it. */
const HEADER_PX = 61

type Props = {
  readonly session: ActiveSession
  readonly clock: Omit<ComponentProps<typeof WorkoutClock>, 'className'>
  readonly onRename: (name: string) => void
  readonly onMinimize: () => void
  readonly onFinish: () => void
}

/** Pinned bar (minimize, name, timer, Finish) and the stats row that scrolls away under it. */
export const SessionHeader = ({ session, clock, onRename, onMinimize, onFinish }: Props) => {
  const { t } = useTranslation()
  const { unit } = useWeightPrefs()
  const muscles = useCombinedMedia(session.exercises)

  const statsRef = useRef<HTMLDListElement>(null)
  const statsInView = useInView(statsRef, HEADER_PX)

  const stats = sessionStats(session)

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 border-b border-line bg-bg px-4">
        <header className="flex items-center gap-2 py-2">
          <IconButton
            onClick={onMinimize}
            aria-label={t('workout.minimize')}
            className="-ml-2"
          >
            <ChevronDown className="size-6" aria-hidden />
          </IconButton>
          {/* Once the stats row scrolls under the header, the time takes the name's place. */}
          {statsInView ? (
            <input
              value={session.name}
              onChange={(e) => onRename(e.target.value)}
              aria-label={t('workout.name')}
              className="min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none"
            />
          ) : (
            <div className="min-w-0 flex-1">
              <WorkoutClock {...clock} className="h-10 rounded-lg pr-2 text-left text-lg font-semibold text-accent" />
            </div>
          )}
          <ClockButton />
          <Button size="sm" variant="primary" onClick={onFinish}>
            {t('workout.finishButton')}
          </Button>
        </header>
      </div>

      <dl ref={statsRef} className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2 border-b border-line py-3">
        <div>
          <dt className="text-sm text-muted">{t('workout.duration')}</dt>
          <dd>
            <WorkoutClock {...clock} className="text-lg text-accent" />
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t('workout.volume')}</dt>
          <dd className="text-lg tabular-nums">{formatMetric('weight', stats.volumeKg, unit)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{t('common.sets')}</dt>
          <dd className="text-lg tabular-nums">{stats.doneSets}</dd>
        </div>
        <div>
          <dt className="sr-only">{t('workout.muscles')}</dt>
          <dd>
            <BodyMap media={muscles} size="sm" />
          </dd>
        </div>
      </dl>
    </>
  )
}
