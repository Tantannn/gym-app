import { Pause, Play, RotateCcw, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from '@/core/i18n'
import { Button, IconButton } from '@/ui'
import { FullScreenLayer } from '../../shell/FullScreenLayer'
import { StoryProgress } from './slides/StoryProgress'
import { TapZone } from './TapZone'

type Props = {
  readonly label: string
  readonly slides: readonly { readonly id: string; readonly content: ReactNode }[]
  readonly onClose: () => void
}

/**
 * Instagram-style story: slides advance on their own, tap right / left (or arrow keys) to move, hold to pause.
 * The last slide stays until closed. Always dark, whatever the theme.
 */
export const StoryPlayer = ({ label, slides, onClose }: Props) => {
  const { t } = useTranslation()

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)

  const last = slides.length - 1
  const isLast = index === last
  const slide = slides[index]

  const go = (step: number) => setIndex((i) => Math.min(last, Math.max(0, i + step)))

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1)
    if (e.key === 'ArrowLeft') go(-1)
  }

  const replay = () => {
    setPaused(false)
    setIndex(0)
  }

  return (
    <FullScreenLayer label={label} onEscape={onClose} onKeyDown={onKeyDown}>
      <div data-no-ripple className="dark relative h-full overflow-hidden bg-bg text-fg">
        <div aria-live="polite">
          <motion.div
            key={slide?.id}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {slide?.content}
          </motion.div>
        </div>

        <TapZone label={t('recap.previous')} side="left" onTap={() => go(-1)} onHold={setHeld} />
        <TapZone label={t('recap.next')} side="right" onTap={() => go(1)} onHold={setHeld} />

        <header className="absolute inset-x-0 top-0 px-3 pt-3">
          <StoryProgress
            label={t('recap.position', { n: index + 1, total: slides.length })}
            count={slides.length}
            index={index}
            paused={paused || held}
            onFilled={() => go(1)}
          />
          <div className="flex items-center justify-end">
            <p className="min-w-0 flex-1 truncate pl-1 text-sm font-semibold">{label}</p>
            <IconButton onClick={() => setPaused(!paused)} aria-label={paused ? t('recap.play') : t('recap.pause')}>
              {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
            </IconButton>
            <IconButton onClick={onClose} aria-label={t('recap.close')}>
              <X className="size-6" aria-hidden />
            </IconButton>
          </div>
        </header>

        {isLast && (
          <footer className="absolute inset-x-0 bottom-0 flex gap-3 px-6 pb-6">
            <Button variant="neutral" size="lg" onClick={replay} className="flex-1">
              <RotateCcw className="size-4" aria-hidden />
              {t('recap.replay')}
            </Button>
            <Button variant="primary" size="lg" onClick={onClose} className="flex-1">
              {t('recap.done')}
            </Button>
          </footer>
        )}
      </div>
    </FullScreenLayer>
  )
}
