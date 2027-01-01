import type { ComponentProps } from 'react'

/** Solid cup with open handles. Lucide's Trophy is an outline: filled in, its handles close up into blobs. */
export const TrophyIcon = (props: Omit<ComponentProps<'svg'>, 'viewBox' | 'children'>) => (
  <svg viewBox="0 0 24 24" {...props}>
    <path
      d="M7 4.6H3.6V6.4A4.4 4.4 0 0 0 8 10.8M17 4.6H20.4V6.4A4.4 4.4 0 0 1 16 10.8"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
    <path d="M6.2 3.2A1.2 1.2 0 0 1 7.4 2H16.6A1.2 1.2 0 0 1 17.8 3.2V9A5.8 5.8 0 0 1 13.4 14.6V17.4H15.6A1.6 1.6 0 0 1 17.2 19V20.8A1.2 1.2 0 0 1 16 22H8A1.2 1.2 0 0 1 6.8 20.8V19A1.6 1.6 0 0 1 8.4 17.4H10.6V14.6A5.8 5.8 0 0 1 6.2 9Z" fill="currentColor" />
  </svg>
)
