import { Dumbbell, House, User, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from '@/core/i18n'
import type { GymTab } from '../types'

// Label key: `app.nav.<id>`.
const TABS = [
  { id: 'home', Icon: House },
  { id: 'workout', Icon: Dumbbell },
  { id: 'profile', Icon: User },
] as const satisfies readonly { id: GymTab; Icon: LucideIcon }[]

type Props = { readonly tab: GymTab; readonly onSelect: (tab: GymTab) => void }

export const BottomNav = ({ tab, onSelect }: Props) => {
  const { t } = useTranslation()

  return (
    <nav aria-label={t('app.nav.main')} className="pb-safe shrink-0 border-t border-line bg-surface">
      <ul className="flex">
        {TABS.map(({ id, Icon }) => {
          const active = tab === id
          return (
            <li key={id} className="flex-1">
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelect(id)}
                className={`flex w-full flex-col items-center gap-0.5 pt-2 pb-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-accent ${active ? 'text-accent' : 'text-fg'}`}
              >
                <span className="relative flex h-8 w-14 items-center justify-center">
                  {active && (
                    <motion.span
                      layoutId="bottom-nav-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                      className="absolute inset-0 rounded-full bg-accent/15"
                    />
                  )}
                  <Icon className="relative size-6" aria-hidden />
                </span>
                {t(`app.nav.${id}`)}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
