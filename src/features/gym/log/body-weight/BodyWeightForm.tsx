import { useState, type SyntheticEvent } from 'react'
import { useTranslation } from '@/core/i18n'
import { useUid } from '@/features/auth'
import { askConfirm, Button } from '@/ui'
import { deleteBodyWeight, saveBodyWeight } from '../../data/gymRepo'
import { bodyWeightSchema, MAX_BODY_KG, MIN_BODY_KG, type BodyWeight } from '../../types'
import { formatTotal, totalInputText, unitToKg } from '../../weight/weightLogic'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { dayKey } from '../calendarLogic'

const FIELD = 'h-11 w-full min-w-0 rounded-lg bg-surface-2 px-3 text-fg tabular-nums outline-none focus:ring-2 focus:ring-accent'

/** One weight per day: saving a day that has one replaces it. */
export const BodyWeightForm = ({ entries }: { readonly entries: readonly BodyWeight[] }) => {
  const { t } = useTranslation()
  const uid = useUid()
  const { unit } = useWeightPrefs()

  // Null = today, also after midnight with the app left open.
  const [pickedDay, setPickedDay] = useState<string | null>(null)
  // Null = not typed yet: show what that day already has.
  const [draft, setDraft] = useState<string | null>(null)
  // The error waits until you leave the field: the "8" of "80" is not a mistake yet.
  const [typing, setTyping] = useState(false)

  const today = dayKey(new Date())
  const day = pickedDay ?? today
  const saved = entries.find((e) => e.id === day)
  const text = draft ?? (saved ? totalInputText(saved.kg, unit) : '')
  const parsed = bodyWeightSchema.safeParse({ id: day, kg: text.trim() === '' ? NaN : unitToKg(Number(text), unit) })
  const valid = parsed.success && day <= today
  const showError = draft !== null && draft !== '' && !typing && !valid

  const save = (e: SyntheticEvent) => {
    e.preventDefault()
    if (!parsed.success || !valid) return
    saveBodyWeight(uid, parsed.data)
    setDraft(null)
  }

  const remove = async () => {
    const ok = await askConfirm({ title: t('progress.bodyWeight.deleteTitle', { date: day }), confirmLabel: t('common.delete'), tone: 'danger' })
    if (!ok) return
    deleteBodyWeight(uid, day)
    setDraft(null)
  }

  return (
    <form onSubmit={save} className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1 text-sm text-muted">
          <span>{t('progress.bodyWeight.weightIn', { unit })}</span>
          <input
            type="number"
            inputMode="decimal"
            step="any"
            value={text}
            onChange={(e) => {
              setDraft(e.target.value)
              setTyping(true)
            }}
            onBlur={() => setTyping(false)}
            aria-invalid={showError}
            className={FIELD}
          />
        </label>
        <label className="space-y-1 text-sm text-muted">
          <span>{t('progress.bodyWeight.date')}</span>
          <input
            type="date"
            value={day}
            max={today}
            onChange={(e) => {
              setPickedDay(e.target.value || null)
              setDraft(null)
            }}
            className={FIELD}
          />
        </label>
      </div>
      {/* Always there, two lines tall: the error must not push the buttons down. */}
      <p role="alert" className="min-h-10 text-sm text-danger">
        {showError && t('progress.bodyWeight.outOfRange', { min: formatTotal(MIN_BODY_KG, unit), max: formatTotal(MAX_BODY_KG, unit), unit })}
      </p>
      <div className="flex gap-2">
        <Button submit disabled={!valid || draft === null} className="flex-1">
          {saved ? t('progress.bodyWeight.update') : t('common.save')}
        </Button>
        {saved && (
          <Button variant="danger" onClick={() => void remove()}>
            {t('common.delete')}
          </Button>
        )}
      </div>
    </form>
  )
}
