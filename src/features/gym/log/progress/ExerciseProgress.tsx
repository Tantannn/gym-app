import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { exerciseOptions } from '../progressLogic'
import type { Workout } from '../../types'
import { ExerciseChart } from './ExerciseChart'

export const ExerciseProgress = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { t } = useTranslation()

  const [pickedKey, setPickedKey] = useState<string | null>(null)

  const options = exerciseOptions(workouts)
  const selected = options.find((o) => o.key === pickedKey) ?? options.at(0)
  if (!selected) return null

  return (
    <section aria-labelledby="exercise-progress-heading" className="space-y-3 py-2">
      <div className="flex items-center gap-2">
        <h2 id="exercise-progress-heading" className="flex-1 text-xl font-semibold">
          {t('progress.exerciseProgress')}
        </h2>
        <label htmlFor="progress-exercise" className="sr-only">
          {t('progress.exercise')}
        </label>
        <select
          id="progress-exercise"
          value={selected.key}
          onChange={(e) => setPickedKey(e.target.value)}
          className="h-11 min-w-0 rounded-xl bg-surface px-3 text-fg outline-none focus:ring-2 focus:ring-accent"
        >
          {options.map((o) => (
            <option key={o.key} value={o.key}>
              {o.name}
            </option>
          ))}
        </select>
      </div>
      <ExerciseChart workouts={workouts} exercise={selected} />
    </section>
  )
}
