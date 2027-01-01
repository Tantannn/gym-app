import type { ComponentType } from 'react'

const TONE = {
  accent: 'bg-accent',
  success: 'bg-success',
  gold: 'bg-gold',
  fire: 'bg-fire',
  purple: 'bg-flame-purple',
  danger: 'bg-danger',
} as const

type Props = { readonly icon: ComponentType<{ readonly className?: string }>; readonly tone: keyof typeof TONE }

/** Small coloured square with a white icon, leading a settings row. */
export const IconTile = ({ icon: Icon, tone }: Props) => (
  <span aria-hidden className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-white ${TONE[tone]}`}>
    <Icon className="size-4.5" />
  </span>
)
