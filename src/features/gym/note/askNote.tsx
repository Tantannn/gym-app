import { t } from '@/core/i18n'
import { askConfirm } from '@/ui'
import { NoteField } from './NoteField'

/** Note sheet for a routine, a day or an exercise: resolves the edited text, or null when cancelled or unchanged. */
export const askNote = async (title: string, before: string): Promise<string | null> => {
  let note = before
  const ok = await askConfirm({
    title,
    confirmLabel: t('routines.note.save'),
    content: <NoteField tone="routine" initial={before} onChange={(text) => (note = text)} />,
  })
  const trimmed = note.trim()
  return ok && trimmed !== before ? trimmed : null
}
