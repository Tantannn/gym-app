/** Routine and day notes are blue, workout notes yellow, so plan and log never look alike. */
export type NoteTone = 'routine' | 'workout'

export const NOTE_TONE = {
  routine: { box: 'border-accent bg-accent/10', icon: 'text-accent', ring: 'focus:ring-accent' },
  workout: { box: 'border-gold bg-gold/10', icon: 'text-gold', ring: 'focus:ring-gold' },
} as const satisfies Record<NoteTone, { box: string; icon: string; ring: string }>
