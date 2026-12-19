import { askConfirm } from '@/ui'
import { NoteField } from './NoteField'

/** Note sheet for a routine or a day: resolves the edited text, or null when cancelled or unchanged. */
export const askNote = async (title: string, before: string): Promise<string | null> => {
  let note = before
  const ok = await askConfirm({
    title,
    confirmLabel: 'Save Note',
    content: <NoteField tone="routine" initial={before} onChange={(text) => (note = text)} />,
  })
  const trimmed = note.trim()
  return ok && trimmed !== before ? trimmed : null
}
