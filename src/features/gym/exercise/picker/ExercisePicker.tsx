import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { EQUIPMENT, EXERCISE_LIBRARY, MUSCLES, type Equipment, type Muscle } from '../exerciseLibrary'
import { filterExercises } from '../exerciseLogic'
import type { ExercisePick } from '../../routines/routineLogic'
import { distanceUnit, trackFor } from '../../log/trackLogic'
import { useCustomExercises } from '../../data/useGymData'
import { applyPerSideToNew, useWeightPrefs } from '../../weight/weightPrefs'
import { ExerciseInfoButton } from '../media/ExerciseInfoButton'
import { CustomExerciseForm } from './CustomExerciseForm'

type Props = { readonly onClose: () => void } & (
  | { readonly mode: 'add'; readonly onAdd: (picks: ExercisePick[]) => void }
  | { readonly mode: 'replace'; readonly replacing: string; readonly onReplace: (pick: ExercisePick) => void }
)

const SELECT = 'h-11 min-w-0 flex-1 rounded-lg bg-surface-2 px-2 text-fg outline-none focus:ring-2 focus:ring-accent'

/** Mount to open. Native modal dialog: focus trap, Escape and focus return come from the platform. */
export const ExercisePicker = (props: Props) => {
  const { onClose } = props
  
  const custom = useCustomExercises()
  const { t } = useTranslation()
  const { unit } = useWeightPrefs()
  useBackHandler(onClose)
  
  const [queryText, setQueryText] = useState('')
  const [muscle, setMuscle] = useState<Muscle | null>(null)
  const [equipment, setEquipment] = useState<Equipment | null>(null)
  const [picked, setPicked] = useState<readonly ExercisePick[]>([])

  const all = [...EXERCISE_LIBRARY, ...(custom.data ?? [])]
  const results = filterExercises(all, { query: queryText, muscle, equipment })
  // Says what gets logged when it isn't weight, so cardio Rowing isn't mistaken for a row weight machine.
  const logs = (id: string) => {
    const track = trackFor(id)
    if (track === 'distanceDuration') return ` · ${t('picker.logsDistance', { unit: distanceUnit(unit) })}`
    return track === 'duration' ? ` · ${t('picker.logsTime')}` : ''
  }
  const isPicked = (id: string) => picked.some((p) => p.exerciseId === id)
  const title = props.mode === 'add' ? t('picker.addExercises') : t('picker.replaceTitle', { name: props.replacing })
  const toggle = (pick: ExercisePick) =>
    setPicked((prev) =>
      prev.some((p) => p.exerciseId === pick.exerciseId)
        ? prev.filter((p) => p.exerciseId !== pick.exerciseId)
        : [...prev, pick],
    )

  // Every add/replace goes through here, so this is where new exercises pick up the per-side default.
  const confirmAdd = () => {
    if (props.mode !== 'add') return
    applyPerSideToNew(picked.map((p) => p.exerciseId))
    props.onAdd([...picked])
  }
  const choose = (pick: ExercisePick) => {
    if (props.mode === 'add') return toggle(pick)
    applyPerSideToNew([pick.exerciseId])
    props.onReplace(pick)
  }

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal()
      }}
      onClose={onClose}
      aria-label={title}
      className="m-auto flex h-[90dvh] w-[min(36rem,100vw-1rem)] flex-col rounded-xl bg-bg p-0 text-fg backdrop:bg-black/50"
    >
      <header className="flex items-center gap-2 border-b border-line p-2">
        <h2 className="flex-1 truncate px-2 font-semibold">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="flex size-11 items-center justify-center text-muted"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>
      <div className="space-y-2 p-2">
        <input
          type="search"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={t('picker.searchExercises')}
          aria-label={t('picker.searchExercises')}
          className="h-11 w-full rounded-lg bg-surface-2 px-3 outline-none focus:ring-2 focus:ring-accent"
        />
        <div className="flex gap-2">
          <select
            aria-label={t('picker.filterByMuscle')}
            value={muscle ?? ''}
            onChange={(e) => setMuscle(MUSCLES.find((m) => m === e.target.value) ?? null)}
            className={SELECT}
          >
            <option value="">{t('picker.allMuscles')}</option>
            {MUSCLES.map((m) => (
              <option key={m} value={m}>
                {t(`picker.muscle.${m}`)}
              </option>
            ))}
          </select>
          <select
            aria-label={t('picker.filterByEquipment')}
            value={equipment ?? ''}
            onChange={(e) => setEquipment(EQUIPMENT.find((q) => q === e.target.value) ?? null)}
            className={SELECT}
          >
            <option value="">{t('picker.allEquipment')}</option>
            {EQUIPMENT.map((q) => (
              <option key={q} value={q}>
                {t(`picker.equipment.${q}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ul className="flex-1 overflow-y-auto px-2" aria-label={t('picker.exercises')}>
        {results.length === 0 && <li className="p-4 text-center text-muted">{t('picker.noMatches')}</li>}
        {results.map((e) => {
          const on = isPicked(e.id)
          return (
            <li key={e.id} className="flex items-center gap-1">
              <ExerciseInfoButton exercise={{ exerciseId: e.id, name: e.name }} />
              <button
                type="button"
                role={props.mode === 'add' ? 'checkbox' : undefined}
                aria-checked={props.mode === 'add' ? on : undefined}
                onClick={() => choose({ exerciseId: e.id, name: e.name })}
                className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 text-left hover:bg-surface-2"
              >
                <span className="flex-1">
                  <span className="block">{e.name}</span>
                  <span className="block text-xs text-muted">
                    {t(`picker.muscle.${e.muscle}`)} · {t(`picker.equipment.${e.equipment}`)}{logs(e.id)}
                  </span>
                </span>
                <span
                  hidden={props.mode === 'replace'}
                  className={`flex size-6 items-center justify-center rounded border-2 ${on ? 'border-accent bg-accent text-white' : 'border-line text-transparent'}`}
                >
                  <Check className="size-4" strokeWidth={3} aria-hidden />
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <footer className="space-y-2 border-t border-line p-2">
        <CustomExerciseForm
          initialName={queryText}
          onCreated={(e) => choose({ exerciseId: e.id, name: e.name })}
        />
        {props.mode === 'add' && (
          <button
            type="button"
            disabled={picked.length === 0}
            onClick={confirmAdd}
            className="h-12 w-full rounded-lg bg-accent font-medium text-white disabled:opacity-50"
          >
            {picked.length > 0 ? t('picker.addCount', { count: picked.length }) : t('picker.addExercises')}
          </button>
        )}
      </footer>
    </dialog>
  )
}
