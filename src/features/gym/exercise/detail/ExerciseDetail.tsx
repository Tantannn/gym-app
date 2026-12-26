import { ArrowLeft } from 'lucide-react'
import { motion } from 'motion/react'
import { useId, useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { useWorkouts } from '../../data/useGymData'
import type { ExerciseRef } from '../../types'
import { useExerciseMedia } from '../media/useExerciseMedia'
import { FullScreenLayer } from '../../shell/FullScreenLayer'
import { ExerciseNoteCard } from '../../note/ExerciseNoteCard'
import { HistoryTab } from './HistoryTab'
import { HowToTab } from './HowToTab'
import { SummaryTab } from './SummaryTab'

/** Label: `progress.tab.<id>`. */
const TABS = ['summary', 'history', 'howto'] as const

type Tab = (typeof TABS)[number]

type Props = { readonly exercise: ExerciseRef; readonly onClose: () => void }

/** Mount to open. Full-screen page: Summary, History, How to. */
export const ExerciseDetail = ({ exercise, onClose }: Props) => {
  const { t } = useTranslation()
  const media = useExerciseMedia(exercise)
  const workouts = useWorkouts()
  const ids = useId()

  const [tab, setTab] = useState<Tab>('summary')

  const body = (() => {
    if (tab === 'howto') return <HowToTab media={media} />
    if (workouts.isPending) return <p className="text-muted">{t('common.loading')}</p>
    if (workouts.isError)
      return (
        <p role="alert" className="text-danger">
          {t('progress.loadHistoryFailed', { message: workouts.error.message })}
        </p>
      )
    return tab === 'summary' ? (
      <SummaryTab exercise={exercise} media={media} workouts={workouts.data} />
    ) : (
      <HistoryTab exercise={exercise} workouts={workouts.data} />
    )
  })()

  return (
    <FullScreenLayer label={exercise.name} onEscape={onClose}>
      <header className="sticky top-0 z-10 bg-bg">
        <div className="flex items-center gap-1 px-2 py-2">
          <button type="button" onClick={onClose} aria-label={t('progress.back')} className="flex size-11 items-center justify-center rounded-full hover:bg-surface-2">
            <ArrowLeft className="size-6" aria-hidden />
          </button>
          <h2 className="min-w-0 flex-1 truncate text-lg font-semibold">{exercise.name}</h2>
        </div>
        <div role="tablist" aria-label={t('progress.exerciseSections')} className="flex border-b border-line">
          {TABS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`${ids}-${id}`}
              aria-selected={tab === id}
              aria-controls={`${ids}-panel`}
              onClick={() => setTab(id)}
              className={`relative h-12 flex-1 font-medium ${tab === id ? 'text-accent' : 'text-muted'}`}
            >
              {t(`progress.tab.${id}`)}
              {tab === id && (
                <motion.span layoutId={`${ids}-tab-underline`} className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-accent" />
              )}
            </button>
          ))}
        </div>
      </header>
      <div role="tabpanel" id={`${ids}-panel`} aria-labelledby={`${ids}-${tab}`} className="space-y-4 p-4">
        <ExerciseNoteCard exerciseId={exercise.exerciseId} />
        {body}
      </div>
    </FullScreenLayer>
  )
}
