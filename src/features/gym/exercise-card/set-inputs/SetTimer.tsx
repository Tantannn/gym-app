import { Play, Square } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { useTick } from '@/core/useTick'
import { Pressable } from '@/ui'
import { formatDuration } from '../../log/trackLogic'
import { setTimerSec } from '../../workout/setTimerLogic'

export type SetTimerProps = {
  /** Epoch ms while this set is being timed, else null. */
  readonly startedAt: number | null
  readonly onStart: () => void
  readonly onStop: () => void
}

export const SetTimerButton = ({ timer, label }: { readonly timer: SetTimerProps; readonly label: string }) => {
  const { t } = useTranslation()

  const running = timer.startedAt !== null
  const Icon = running ? Square : Play
  return (
    <Pressable
      onClick={running ? timer.onStop : timer.onStart}
      aria-label={running ? t('exerciseCard.fields.stopTimer', { label }) : t('exerciseCard.fields.startTimer', { label })}
      className={`flex h-10 w-full items-center justify-center rounded-lg ${running ? 'bg-accent text-white' : 'bg-surface-2 text-accent'}`}
    >
      <Icon className="size-4" fill="currentColor" aria-hidden />
    </Pressable>
  )
}

/** Takes the time box's place while the set is being timed. */
export const RunningTime = ({ startedAt }: { readonly startedAt: number }) => {
  const now = useTick(true, startedAt)

  return <span className="text-center font-semibold text-accent tabular-nums">{formatDuration(setTimerSec(startedAt, now))}</span>
}
