import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from '@/core/i18n'
import { IconButton } from '../IconButton'
import { ScreenTitle } from '../text/ScreenTitle'
import { FullScreenLayer } from '../sheet/FullScreenLayer'

type Props = {
  readonly title: string
  readonly onClose: () => void
  /** SettingsGroups, or any stacked sections. */
  readonly children: ReactNode
}

/** Full-screen page (settings, Explore): pinned title with a back arrow, sections below. Changes apply at once, so there is no Save. */
export const SettingsScreen = ({ title, onClose, children }: Props) => {
  const { t } = useTranslation()

  return (
    <FullScreenLayer label={title} onEscape={onClose}>
      <header className="sticky top-0 z-10 flex h-11 items-center gap-2 border-b border-line bg-bg px-2">
        <IconButton onClick={onClose} aria-label={t('history.back')}>
          <ArrowLeft className="size-6" aria-hidden />
        </IconButton>
        <ScreenTitle size="lg">{title}</ScreenTitle>
      </header>
      <div className="mx-auto max-w-lg space-y-6 px-4 py-5">{children}</div>
    </FullScreenLayer>
  )
}
