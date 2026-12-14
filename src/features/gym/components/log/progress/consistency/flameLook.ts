import type { FlameTier } from '../../../../progress/calendarLogic'

/** Per level: size, flame + hot core colors, glow. Grows, then turns red, then blue-hot. */
export const TIER_LOOK = {
  spark: { size: 'size-16', flame: 'fill-fire text-fire', core: 'fill-gold text-gold', glow: 'bg-fire/40', text: 'text-fire' },
  blaze: { size: 'size-20', flame: 'fill-fire text-fire', core: 'fill-gold text-gold', glow: 'bg-fire/60', text: 'text-fire' },
  inferno: { size: 'size-24', flame: 'fill-danger text-danger', core: 'fill-gold text-gold', glow: 'bg-danger/60', text: 'text-danger' },
  blue: { size: 'size-24', flame: 'fill-accent text-accent', core: 'fill-white text-white', glow: 'bg-accent/60', text: 'text-accent' },
} as const satisfies Record<FlameTier, { size: string; flame: string; core: string; glow: string; text: string }>
