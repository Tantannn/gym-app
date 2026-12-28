import { Link2 } from 'lucide-react'
import { useTranslation } from '@/core/i18n'

/** Same letter = same superset. Nothing for an exercise on its own. */
export const SupersetBadge = ({ letter }: { readonly letter: string | null }) => {
  const { t } = useTranslation()

  if (letter === null) return null
  return (
    <p className="flex w-fit items-center gap-1 rounded-md bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">
      <Link2 className="size-3.5" aria-hidden /> {t('exerciseCard.superset.label', { letter })}
    </p>
  )
}
