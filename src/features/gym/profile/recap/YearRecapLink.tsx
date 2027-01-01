import { ChevronRight, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { Pressable } from '@/ui'
import type { Workout } from '../../types'
import { YearRecap } from './YearRecap'
import { recapYearFor, workoutsInYear } from './yearLogic'

/** Profile card that plays the year's story, only in December and January. Older years: PastRecaps in settings. */
export const YearRecapLink = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { t } = useTranslation()

  // Not in the URL on purpose: a reload should land on the profile, not mid-story.
  const [open, setOpen] = useState(false)

  const year = recapYearFor(new Date())

  if (year === null || workoutsInYear(workouts, year).length === 0) return null
  return (
    <>
      <Pressable
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-xl bg-linear-to-r from-flame-purple/35 to-fire/35 p-4 text-left hover:from-flame-purple/45 hover:to-fire/45"
      >
        <Sparkles className="size-6 shrink-0 text-gold" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{t('recap.title', { year })}</span>
          <span className="block text-sm">{t('recap.subtitle')}</span>
        </span>
        <ChevronRight className="size-5" aria-hidden />
      </Pressable>
      {open && <YearRecap workouts={workouts} year={year} onClose={() => setOpen(false)} />}
    </>
  )
}
