import { useId, type ReactNode } from 'react'

type Props = { readonly title: string; readonly children: ReactNode }

/** Titled card of settings rows with a line between them. Each row brings its own padding. */
export const SettingsGroup = ({ title, children }: Props) => {
  const id = useId()

  return (
    <section aria-labelledby={id} className="space-y-2">
      <h2 id={id} className="px-4 text-sm font-semibold text-muted">
        {title}
      </h2>
      <div className="divide-y divide-line overflow-hidden rounded-2xl bg-surface">{children}</div>
    </section>
  )
}
