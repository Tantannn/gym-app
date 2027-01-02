import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { useUid } from '@/features/auth'
import { RowButton, SettingsScreen } from '@/ui'
import { createRoutine } from '../../data/gymRepo'
import { applyPerSideToNew } from '../../weight/weightPrefs'
import { programDays } from './programLogic'
import { ProgramPreview } from './ProgramPreview'
import { PROGRAMS, type Program } from './programs'

type Props = {
  readonly onClose: () => void
  /** The routine exists; open its first day. */
  readonly onAdded: (routineId: string, firstDayId: string) => void
}

/** Full-screen list of ready-made programs; tap one to preview it, then add it as a routine. Mount to open. */
export const ExplorePrograms = ({ onClose, onAdded }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()

  const [previewed, setPreviewed] = useState<Program | null>(null)

  const add = (program: Program) => {
    const days = programDays(program)
    const [firstDay] = days
    if (!firstDay) return // every program has a day; guards the type
    applyPerSideToNew(days.flatMap((d) => d.exercises.map((e) => e.exerciseId)))
    const id = createRoutine(uid, t(program.name), days)
    onClose()
    onAdded(id, firstDay.id)
  }

  return (
    <>
      <SettingsScreen title={t('routines.explore.title')} onClose={onClose}>
        <ul className="space-y-3">
          {PROGRAMS.map((program) => (
            <li key={program.id}>
              <RowButton onClick={() => setPreviewed(program)}>
                <span className="min-w-0 flex-1 py-3">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-lg font-semibold">{t(program.name)}</span>
                    <span className="shrink-0 text-sm text-muted">{t('routines.newSheet.days', { count: program.days.length })}</span>
                  </span>
                  <span className="mt-1 block text-sm font-normal text-muted">{t(program.description)}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
              </RowButton>
            </li>
          ))}
        </ul>
      </SettingsScreen>
      {previewed && <ProgramPreview program={previewed} onClose={() => setPreviewed(null)} onAdd={() => add(previewed)} />}
    </>
  )
}
