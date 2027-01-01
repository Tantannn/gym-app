import type { ReactNode } from 'react'

type Props = {
  /** `label`: tapping anywhere on the row focuses its one field. `div`: plain text, or a group of buttons that names itself. */
  readonly as?: 'label' | 'div'
  /** Leading IconTile. */
  readonly icon: ReactNode
  readonly label: string
  /** The control, on the right. */
  readonly children?: ReactNode
}

/** Settings row with a small control on the right. */
export const SettingRow = ({ as: Tag = 'label', icon, label, children }: Props) => (
  <Tag className="flex min-h-14 items-center gap-3 px-4">
    {icon}
    <span className="min-w-0 flex-1 truncate">{label}</span>
    {children}
  </Tag>
)
