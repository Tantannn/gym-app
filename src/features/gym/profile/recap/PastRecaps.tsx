import { History } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { Button, IconTile } from '@/ui'
import { useWorkouts } from '../../data/useGymData'
import { YearRecap } from './YearRecap'
import { pastRecapYears } from './yearLogic'

/** Row for a SettingsGroup: replays of finished years, one button each. Nothing until there is one. */
export const PastRecaps = () => {
  const { t } = useTranslation()
  const workouts = useWorkouts().data ?? []

  const [openYear, setOpenYear] = useState<number | null>(null)

  const years = pastRecapYears(workouts, new Date())

  if (years.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-3 px-4 py-2">
      <IconTile icon={History} tone="purple" />
      <p className="flex-1 whitespace-nowrap">{t('recap.past')}</p>
      <div className="flex flex-wrap gap-2">
        {years.map((year) => (
          <Button key={year} onClick={() => setOpenYear(year)} aria-label={t('recap.title', { year })} className="tabular-nums">
            {year}
          </Button>
        ))}
      </div>
      {openYear !== null && <YearRecap workouts={workouts} year={openYear} onClose={() => setOpenYear(null)} />}
    </div>
  )
}
