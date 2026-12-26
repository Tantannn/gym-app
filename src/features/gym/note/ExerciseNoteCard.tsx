import { useExerciseNote } from '../data/useGymData'
import { NoteCard } from './NoteCard'

/** The exercise's own note (setup, form cues), the same wherever the exercise shows; nothing when it has none. */
export const ExerciseNoteCard = ({ exerciseId }: { readonly exerciseId: string | undefined }) => {
  const note = useExerciseNote(exerciseId)

  return note ? <NoteCard note={note} tone="routine" /> : null
}
