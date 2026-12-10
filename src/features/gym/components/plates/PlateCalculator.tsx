import { useState } from 'react'
import { Drawer } from 'vaul'
import { useBackHandler } from '@/core/backButton'
import type { WorkoutSet } from '../../types'
import { BARS, loadBar, PLATES } from '../../weight/plateLogic'
import { formatTotal, unitToKg } from '../../weight/weightLogic'
import { setWeightPrefs, togglePlate, useWeightPrefs } from '../../weight/weightPrefs'
import { BarbellDiagram } from './BarbellDiagram'

type Props = {
  readonly exerciseName: string
  readonly sets: readonly WorkoutSet[]
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

const CHIP = 'h-11 shrink-0 rounded-full px-4 font-medium tabular-nums transition-colors'
const on = (active: boolean) => (active ? 'bg-accent text-white' : 'bg-surface-2 text-fg')

/** First unticked set with a weight, else the last set with one: the one you're about to load. */
const defaultSetId = (sets: readonly WorkoutSet[]) =>
  (sets.find((s) => !s.isDone && s.weightKg !== null) ?? sets.findLast((s) => s.weightKg !== null))?.id ?? null

/** Bottom sheet: which plates go on each side for a set's weight, with the user's plates and bar. */
export const PlateCalculator = ({ exerciseName, sets, open, onOpenChange }: Props) => {
  useBackHandler(() => onOpenChange(false), open)
  const prefs = useWeightPrefs()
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
        <Drawer.Content className="pb-safe fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[90dvh] max-w-lg overflow-y-auto rounded-t-3xl bg-surface pt-3 text-fg outline-none">
          <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" aria-hidden />
          <Drawer.Title className="text-center text-lg font-semibold">Plate Calculator</Drawer.Title>
          <Drawer.Description className="text-center text-muted">
            {target?.weightKg != null ? `${exerciseName} · Target ${formatTotal(target.weightKg, unit)} ${unit}` : 'Enter a weight in a set first.'}
          </Drawer.Description>

          {weighted.length > 1 && (
            <div role="radiogroup" aria-label="Set" className="mt-4 flex gap-2 overflow-x-auto px-4">
              {weighted.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={s.id === target?.id}
                  onClick={() => setPickedId(s.id)}
                  className={`${CHIP} h-9 text-sm ${on(s.id === target?.id)}`}
                >
                  Set {sets.indexOf(s) + 1}
                </button>
              ))}
            </div>
          )}

          <div className="mt-2 border-y border-line bg-bg/40 px-4 py-4">
            {load && <BarbellDiagram plates={load.perSide} barKg={prefs.barKg} unit={unit} />}
            {load && load.shortKg > 0 && (
              <p role="status" className="text-center text-sm text-gold">
                Can't make it exactly with your plates: closest is {formatTotal(load.loadedKg, unit)} {unit}.
              </p>
            )}
            {load && (
              <p className="mt-1 text-center text-sm text-muted">
                {load.perSide.length ? `Each side: ${load.perSide.join(' + ')} ${unit}` : 'Just the bar'}
              </p>
            )}
          </div>

          <section aria-labelledby="equipment-heading" className="space-y-4 px-4 pt-5 pb-6">
            <h3 id="equipment-heading" className="text-lg font-semibold">
              Available Equipment
            </h3>
            <div className="space-y-2">
              <p className="text-sm text-muted">Plates ({unit}) · tap to switch off ones you don't have</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {PLATES[unit].map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={!prefs.platesOff[unit].includes(p)}
                    onClick={() => togglePlate(p)}
                    className={`${CHIP} min-w-11 px-3 ${on(!prefs.platesOff[unit].includes(p))}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted">Bar ({unit})</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {BARS[unit].map((b) => {
                  const kg = unitToKg(b.value, unit)
                  const active = Math.abs(prefs.barKg - kg) < 0.01
                  return (
                    <button
                      key={b.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setWeightPrefs({ barKg: kg })}
                      className={`${CHIP} ${on(active)}`}
                    >
                      {b.label} ({b.value}
                      {unit})
                    </button>
                  )
                })}
              </div>
            </div>
          </section>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
