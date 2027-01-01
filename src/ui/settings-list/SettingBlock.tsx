import { useId, type ReactNode } from 'react'

type Props = {
  /** Leading IconTile. */
  readonly icon: ReactNode
  readonly label: string
  /** The choices, under the label; pass the id on as their aria-labelledby. */
  readonly children: (labelId: string) => ReactNode
}

/** Settings row whose choices need their own line below the label. */
export const SettingBlock = ({ icon, label, children }: Props) => {
  const id = useId()

  return (
    <div className="flex items-start gap-3 px-4 py-3">
      {icon}
      <div className="min-w-0 flex-1 space-y-2">
        <p id={id}>{label}</p>
        {children(id)}
      </div>
    </div>
  )
}
