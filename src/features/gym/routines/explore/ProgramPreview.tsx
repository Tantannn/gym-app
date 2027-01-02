import { useTranslation } from '@/core/i18n'
import { Button, SettingsScreen } from '@/ui'
import { ExerciseInfoButton } from '../../exercise/media/ExerciseInfoButton'
import { exerciseName, formatTarget } from './programLogic'
import type { Program } from './programs'

type Props = {
  readonly program: Program
  readonly onClose: () => void
  readonly onAdd: () => void
}

/** Every day of a program with its exercises and targets, before adding it. */
export const ProgramPreview = ({ program, onClose, onAdd }: Props) => {
  const { t } = useTranslation()

  return (
    <SettingsScreen title={t(program.name)} onClose={onClose}>
      <p className="text-muted">{t(program.description)}</p>
      <Button size="lg" variant="primary" onClick={onAdd} className="w-full">
        {t('routines.explore.add')}
      </Button>
      {program.days.map((day) => (
        <section key={day.name} aria-label={t(day.name)} className="space-y-2">
          <h3 className="text-lg font-semibold">{t(day.name)}</h3>
          <ul className="space-y-3 rounded-2xl bg-surface p-4">
            {day.exercises.map((e) => (
              <li key={e.exerciseId} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <ExerciseInfoButton exercise={{ exerciseId: e.exerciseId, name: exerciseName(e.exerciseId) }} withName />
                </div>
                <span className="shrink-0 text-muted tabular-nums">{formatTarget(e)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </SettingsScreen>
  )
}
