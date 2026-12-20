import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from '@/core/i18n'
import { useUid } from '@/features/auth'
import { EQUIPMENT, MUSCLES, type Equipment, type Muscle } from '../exerciseLibrary'
import { createCustomExercise } from '../../data/gymRepo'
import type { CustomExercise } from '../../types'

type Props = {
  readonly initialName: string
  readonly onCreated: (exercise: CustomExercise) => void
}

const FIELD = 'h-11 min-w-0 rounded-lg bg-surface-2 px-2 text-fg outline-none focus:ring-2 focus:ring-accent'

/** Collapsed by default; opening it seeds the name from the current search. */
export const CustomExerciseForm = ({ initialName, onCreated }: Props) => {
  const uid = useUid()
  const { t } = useTranslation()

  const [name, setName] = useState<string | null>(null)
  const [muscle, setMuscle] = useState<Muscle>('chest')
  const [equipment, setEquipment] = useState<Equipment>('other')

  if (name === null)
    return (
      <button
        type="button"
        onClick={() => setName(initialName.trim())}
        className="flex h-11 w-full items-center justify-center gap-1 rounded-lg text-sm text-accent hover:bg-surface-2"
      >
        <Plus className="size-4" aria-hidden /> {t('picker.createCustom')}
      </button>
    )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onCreated(createCustomExercise(uid, trimmed, muscle, equipment))
    setName(null)
  }

  return (
    <form onSubmit={submit} aria-label={t('picker.createCustom')} className="flex flex-wrap gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t('picker.exerciseName')}
        aria-label={t('picker.customExerciseName')}
        className={`${FIELD} basis-full`}
      />
      <select
        aria-label={t('picker.primaryMuscle')}
        value={muscle}
        onChange={(e) => setMuscle(MUSCLES.find((m) => m === e.target.value) ?? 'chest')}
        className={`${FIELD} flex-1`}
      >
        {MUSCLES.map((m) => (
          <option key={m} value={m}>
            {t(`picker.muscle.${m}`)}
          </option>
        ))}
      </select>
      <select
        aria-label={t('picker.equipmentLabel')}
        value={equipment}
        onChange={(e) => setEquipment(EQUIPMENT.find((q) => q === e.target.value) ?? 'other')}
        className={`${FIELD} flex-1`}
      >
        {EQUIPMENT.map((q) => (
          <option key={q} value={q}>
            {t(`picker.equipment.${q}`)}
          </option>
        ))}
      </select>
      <button type="button" onClick={() => setName(null)} className="h-11 rounded-lg px-3 text-muted">
        {t('common.cancel')}
      </button>
      <button type="submit" className="h-11 rounded-lg bg-surface-2 px-3 font-medium text-accent">
        {t('picker.create')}
      </button>
    </form>
  )
}
