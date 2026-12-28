import type { ReactNode } from 'react'

type Props = {
  readonly children: ReactNode
}

/** One muted line of small text above or below a main label; cut with an ellipsis when too long. */
export const Caption = ({ children }: Props) => <span className="block truncate text-xs text-muted">{children}</span>
