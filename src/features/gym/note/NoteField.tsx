import { useId, useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { MAX_NOTE_WORDS, clipWords, countWords } from '../types'
import { NOTE_TONE, type NoteTone } from './noteTone'

type Props = {
  readonly initial: string
  readonly onChange: (note: string) => void
  readonly tone: NoteTone
}

/**
 * Note textarea that stops at MAX_NOTE_WORDS words. Holds its own text, so it also works inside an
 * askConfirm sheet. Used by Edit Workout and the routine day's "Add note".
 */
export const NoteField = ({ initial, onChange, tone }: Props) => {
  const { t } = useTranslation()
  const id = useId()

  const [text, setText] = useState(initial)

  const words = countWords(text)
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between px-1">
        <label htmlFor={id} className="text-sm text-muted">
          {t('routines.note.label')}
        </label>
        <span className={`text-xs tabular-nums ${words >= MAX_NOTE_WORDS ? 'text-gold' : 'text-muted'}`}>
          {t('routines.note.words', { n: words, max: MAX_NOTE_WORDS })}
        </span>
      </div>
      <textarea
        id={id}
        value={text}
        onChange={(e) => {
          const next = clipWords(e.target.value)
          setText(next)
          onChange(next)
        }}
        rows={2}
        placeholder={t('routines.note.placeholder')}
        className={`field-sizing-content min-h-14 w-full resize-none rounded-lg border-l-2 px-3 py-2 text-sm outline-none focus:ring-2 ${NOTE_TONE[tone].box} ${NOTE_TONE[tone].ring}`}
      />
    </div>
  )
}
