import { Pressable } from './Pressable'

type Props<T extends string | number> = {
  readonly options: readonly { readonly value: T; readonly label: string }[]
  readonly value: T
  readonly onChange: (value: T) => void
  /** Names the group: pass one of the two. */
  readonly 'aria-label'?: string
  readonly 'aria-labelledby'?: string
}

/** Small joined switch between a few short options, e.g. kg | lb. */
export const SegmentedToggle = <T extends string | number,>({ options, value, onChange, ...label }: Props<T>) => (
  <div role="group" {...label} className="inline-flex shrink-0 rounded-md bg-surface-2 p-0.5">
    {options.map((o) => (
      <Pressable
        key={o.value}
        aria-pressed={o.value === value}
        onClick={() => onChange(o.value)}
        className={`h-7 rounded px-2.5 text-xs font-medium ${o.value === value ? 'bg-surface text-accent shadow-sm' : 'text-muted'}`}
      >
        {o.label}
      </Pressable>
    ))}
  </div>
)
