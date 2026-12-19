import { StickyNote } from 'lucide-react'
import { NOTE_TONE, type NoteTone } from './noteTone'

type Props = {
  readonly note: string
  readonly tone: NoteTone
  /** Day cards show the first lines only; the workout page shows it all. */
  readonly clamp?: boolean
}

/** A saved note: one compact tinted line with a note icon, so it reads as the user's own words. */
export const NoteCard = ({ note, tone, clamp = false }: Props) => (
  <p className={`flex gap-2 rounded-lg border-l-2 px-2.5 py-1.5 text-sm ${NOTE_TONE[tone].box}`}>
    <StickyNote className={`mt-0.5 size-3.5 shrink-0 ${NOTE_TONE[tone].icon}`} aria-label="Note" role="img" />
    <span className={`min-w-0 whitespace-pre-line ${clamp ? 'line-clamp-2' : ''}`}>{note}</span>
  </p>
)
