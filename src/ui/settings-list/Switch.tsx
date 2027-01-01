import { useId, type ReactNode } from 'react'
import { Pressable } from '../Pressable'

type Props = {
  readonly label: string
  /** Small print under the label. */
  readonly hint?: string
  /** Leading IconTile. */
  readonly icon?: ReactNode
  readonly checked: boolean
  readonly onChange: (next: boolean) => void
}

/** Settings row with an on/off switch; the whole row is the target. */
export const Switch = ({ label, hint, icon, checked, onChange }: Props) => {
  const id = useId()

  return (
  <Pressable
    role="switch"
    aria-labelledby={id}
    aria-describedby={hint && `${id}-hint`}
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left focus-visible:-outline-offset-2"
  >
    {icon}
    <span className="min-w-0 flex-1">
      <span id={id} className="block">{label}</span>
      {hint && <span id={`${id}-hint`} className="block text-sm text-muted">{hint}</span>}
    </span>
    <span aria-hidden className={`flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${checked ? 'bg-success' : 'bg-surface-2'}`}>
      <span className={`size-6 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </span>
  </Pressable>
  )
}
