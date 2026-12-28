import type { FlameTier } from '../calendarLogic'

/** Per level: size, flame + hot core colors, dim flame (this week still empty), glow. Grows, then turns red, then blue, purple and white-hot. */
export const TIER_LOOK = {
  spark: { size: 'size-16', flame: 'fill-fire text-fire', dim: 'fill-fire/25 text-fire/60', core: 'fill-gold text-gold', glow: 'bg-fire/40', text: 'text-fire' },
  blaze: { size: 'size-20', flame: 'fill-fire text-fire', dim: 'fill-fire/25 text-fire/60', core: 'fill-gold text-gold', glow: 'bg-fire/60', text: 'text-fire' },
  inferno: { size: 'size-24', flame: 'fill-danger text-danger', dim: 'fill-danger/25 text-danger/60', core: 'fill-gold text-gold', glow: 'bg-danger/60', text: 'text-danger' },
  blue: { size: 'size-24', flame: 'fill-accent text-accent', dim: 'fill-accent/25 text-accent/60', core: 'fill-white text-white', glow: 'bg-accent/60', text: 'text-accent' },
  purple: { size: 'size-28', flame: 'fill-flame-purple text-flame-purple', dim: 'fill-flame-purple/25 text-flame-purple/60', core: 'fill-white text-white', glow: 'bg-flame-purple/60', text: 'text-flame-purple' },
  white: { size: 'size-28', flame: 'fill-flame-white text-flame-white', dim: 'fill-flame-white/25 text-flame-white/60', core: 'fill-accent text-accent', glow: 'bg-accent/70', text: 'text-accent' },
} as const satisfies Record<FlameTier, { size: string; flame: string; dim: string; core: string; glow: string; text: string }>
