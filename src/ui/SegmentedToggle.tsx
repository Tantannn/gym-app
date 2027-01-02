import { Pressable } from './Pressable'

const SIZE = {
  sm: { group: 'inline-flex shrink-0', option: 'h-7 px-2.5 text-xs' },
  /** Full width, every option equally wide. */
  full: { group: 'grid auto-cols-fr grid-flow-col', option: 'h-10 px-2 text-sm' },
} as const

type Props<T extends string | number> = {
  readonly options: readonly { readonly value: T; readonly label: string }[]
  readonly value: T
  readonly onChange: (value: T) => void
  readonly size?: keyof typeof SIZE
  /** Names the group: pass one of the two. */
  readonly 'aria-label'?: string
  readonly 'aria-labelledby'?: string
}

/** Joined switch between a few short options, e.g. kg | lb. */
export const SegmentedToggle = <T extends string | number,>({ options, value, onChange, size = 'sm', ...label }: Props<T>) => (
  <div role="group" {...label} className={`${SIZE[size].group} rounded-md bg-surface-2 p-0.5`}>
    {options.map((o) => (
      <Pressable
        key={o.value}
        aria-pressed={o.value === value}
        onClick={() => onChange(o.value)}
        className={`rounded font-medium ${SIZE[size].option} ${o.value === value ? 'bg-surface text-accent shadow-sm' : 'text-muted'}`}
      >
        {o.label}
      </Pressable>
    ))}
  </div>
)
