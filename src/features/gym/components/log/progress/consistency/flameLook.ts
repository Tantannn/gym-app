import type { FlameTier } from '../../../../progress/calendarLogic'

/** Per level: size, flame + hot core colors, glow. Grows, then turns red, then blue, purple and white-hot. */
export const TIER_LOOK = {
  spark: { size: 'size-16', flame: 'fill-fire text-fire', core: 'fill-gold text-gold', glow: 'bg-fire/40', text: 'text-fire' },
  blaze: { size: 'size-20', flame: 'fill-fire text-fire', core: 'fill-gold text-gold', glow: 'bg-fire/60', text: 'text-fire' },
  inferno: { size: 'size-24', flame: 'fill-danger text-danger', core: 'fill-gold text-gold', glow: 'bg-danger/60', text: 'text-danger' },
  blue: { size: 'size-24', flame: 'fill-accent text-accent', core: 'fill-white text-white', glow: 'bg-accent/60', text: 'text-accent' },
  purple: { size: 'size-28', flame: 'fill-flame-purple text-flame-purple', core: 'fill-white text-white', glow: 'bg-flame-purple/60', text: 'text-flame-purple' },
  white: { size: 'size-28', flame: 'fill-flame-white text-flame-white', core: 'fill-accent text-accent', glow: 'bg-accent/70', text: 'text-accent' },
} as const satisfies Record<FlameTier, { size: string; flame: string; core: string; glow: string; text: string }>
