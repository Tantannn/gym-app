type Props<T extends string> = {
  readonly label: string
  readonly options: readonly { readonly value: T; readonly label: string }[]
  readonly value: T
  readonly onChange: (value: T) => void
}

export const MetricToggle = <T extends string,>({ label, options, value, onChange }: Props<T>) => (
  <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="radio"
        aria-checked={value === o.value}
        onClick={() => onChange(o.value)}
        className={`h-9 rounded-full px-4 outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          value === o.value ? 'bg-accent text-white' : 'bg-surface-2 text-fg'
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
)
