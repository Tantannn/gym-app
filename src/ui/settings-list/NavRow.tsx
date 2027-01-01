import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { RowButton } from '../RowButton'

type Props = {
  /** Leading IconTile. */
  readonly icon: ReactNode
  readonly label: string
  readonly onClick: () => void
}

/** Settings row that opens another page. */
export const NavRow = ({ icon, label, onClick }: Props) => (
  <RowButton variant="setting" onClick={onClick}>
    {icon}
    <span className="min-w-0 flex-1 truncate">{label}</span>
    <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
  </RowButton>
)
