import { useState } from 'react'
import { Drawer } from 'vaul'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { ToggleChip } from '@/ui'
import type { WorkoutSet } from '../../types'
import { BARS, loadBar, PLATES } from '../../weight/plateLogic'
import { formatTotal, prefsForExercise, unitToKg } from '../../weight/weightLogic'
import { setExerciseBar, togglePlate, useWeightPrefs } from '../../weight/weightPrefs'
import { BarbellDiagram } from './BarbellDiagram'

type Props = {
  readonly exerciseName: string
  /** Bar buttons set this exercise's bar. */
  readonly exerciseId: string
  readonly sets: readonly WorkoutSet[]
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

/** First unticked set with a weight, else the last set with one: the one you're about to load. */
const defaultSetId = (sets: readonly WorkoutSet[]) =>
  (sets.find((s) => !s.isDone && s.weightKg !== null) ?? sets.findLast((s) => s.weightKg !== null))?.id ?? null

/** Bottom sheet: which plates go on each side for a set's weight, with the user's plates and bar. */
export const PlateCalculator = ({ exerciseName, exerciseId, sets, open, onOpenChange }: Props) => {
  useBackHandler(() => onOpenChange(false), open)
  const prefs = prefsForExercise(useWeightPrefs(), exerciseId)
  const { t } = useTranslation()

  const [pickedId, setPickedId] = useState<string | null>(null)

  const weighted = sets.filter((s) => s.weightKg !== null)
  const target = weighted.find((s) => s.id === pickedId) ?? weighted.find((s) => s.id === defaultSetId(sets))
  const { unit } = prefs
  const available = PLATES[unit].filter((p) => !prefs.platesOff[unit].includes(p))
  const load = target?.weightKg != null ? loadBar(target.weightKg, prefs.barKg, available, unit) : null

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Drawer.Content className="pb-safe fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] max-w-lg flex-col rounded-t-3xl bg-surface pt-3 text-fg outline-none">
          <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" aria-hidden />
          {/* Scroll inside, never on Drawer.Content: vaul hangs a 200%-tall ::after under the drawer,
              which a scrolling Content would count as content (a long empty scroll). */}
          <div className="min-h-0 overflow-y-auto">
            <Drawer.Title className="text-center text-lg font-semibold">{t('exerciseCard.plates.title')}</Drawer.Title>
            <Drawer.Description className="text-center text-muted">
              {target?.weightKg != null
                ? t('exerciseCard.plates.target', { name: exerciseName, weight: formatTotal(target.weightKg, unit), unit })
                : t('exerciseCard.plates.noWeight')}
            </Drawer.Description>

            {weighted.length > 1 && (
              <div role="radiogroup" aria-label={t('common.set')} className="mt-4 flex gap-2 overflow-x-auto px-4">
                {weighted.map((s) => (
                  <ToggleChip
                    key={s.id}
                    role="radio"
                    aria-checked={s.id === target?.id}
                    onClick={() => setPickedId(s.id)}
                    active={s.id === target?.id}
                    shape="pill"
                    className="h-9 shrink-0 px-4 text-sm font-medium"
                  >
                    {t('exerciseCard.setRow.name', { n: sets.indexOf(s) + 1 })}
                  </ToggleChip>
                ))}
              </div>
            )}

            <div className="mt-2 border-y border-line bg-bg/40 px-4 py-4">
              {load && <BarbellDiagram plates={load.perSide} barKg={prefs.barKg} unit={unit} />}
              {load && load.shortKg > 0 && (
                <p role="status" className="text-center text-sm text-gold">
                  {t('exerciseCard.plates.short', { weight: formatTotal(load.loadedKg, unit), unit })}
                </p>
              )}
              {load && (
                <p className="mt-1 text-center text-sm text-muted">
                  {load.perSide.length
                    ? t('exerciseCard.plates.eachSide', { plates: load.perSide.join(' + '), unit })
                    : t('exerciseCard.plates.justBar')}
                </p>
              )}
            </div>

            {/* Collapsed like Hevy's "Manage": the sheet stays short; plates and bar rarely change. */}
            <details className="group px-4 pt-4 pb-6">
              <summary className="flex h-11 cursor-pointer list-none items-center justify-between rounded-lg focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                <span className="text-lg font-semibold">{t('exerciseCard.plates.equipment')}</span>
                <span className="text-accent">
                  <span className="group-open:hidden">{t('exerciseCard.plates.manage')}</span>
                  <span className="hidden group-open:inline">{t('common.done')}</span>
                </span>
              </summary>
              <div className="space-y-4 pt-3">
                <div className="space-y-2">
                  <p className="text-sm text-muted">{t('exerciseCard.plates.platesHint', { unit })}</p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {PLATES[unit].map((p) => (
                      <ToggleChip
                        key={p}
                        aria-pressed={!prefs.platesOff[unit].includes(p)}
                        onClick={() => togglePlate(p)}
                        active={!prefs.platesOff[unit].includes(p)}
                        shape="pill"
                        className="h-11 min-w-11 shrink-0 px-3 font-medium"
                      >
                        {p}
                      </ToggleChip>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted">{t('exerciseCard.plates.bar', { unit })}</p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {BARS[unit].map((b) => {
                      const kg = unitToKg(b.value, unit)
                      const active = Math.abs(prefs.barKg - kg) < 0.01
                      return (
                        <ToggleChip
                          key={b.value}
                          aria-pressed={active}
                          onClick={() => setExerciseBar(exerciseId, kg)}
                          active={active}
                          shape="pill"
                          className="h-11 shrink-0 px-4 font-medium"
                        >
                          {b.label} ({b.value}
                          {unit})
                        </ToggleChip>
                      )
                    })}
                  </div>
                </div>
              </div>
            </details>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
