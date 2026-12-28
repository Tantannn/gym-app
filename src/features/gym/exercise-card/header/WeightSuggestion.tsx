import { TrendingUp } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { Pressable } from '@/ui'

export type WeightSuggestionData = { readonly label: string; readonly onApply: () => void }

/** "Try +2.5 kg", one line under the setting chips. */
export const WeightSuggestion = ({ label, onApply }: WeightSuggestionData) => {
  const { t } = useTranslation()

  return (
    <p className="flex min-h-9 items-center gap-2 rounded-lg bg-success/10 px-3 text-sm text-success">
      <TrendingUp className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 truncate">{t('exerciseCard.note.bump', { label })}</span>
      <Pressable onClick={onApply} className="h-8 shrink-0 rounded-md px-2 font-semibold hover:bg-success/15">
        {t('exerciseCard.note.apply')}
      </Pressable>
    </p>
  )
}
