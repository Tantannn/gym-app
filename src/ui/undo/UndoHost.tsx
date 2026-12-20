import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { useTranslation } from '@/core/i18n'
import { dismissUndo, runUndo, useUndoRequest } from './undoStore'

const VISIBLE_MS = 5000

/** Mount once at the app shell. Sits just above the rest bar (~72px) and bottom nav (~64px), plus the safe area. */
export const UndoHost = () => {
  const { t } = useTranslation()
  const request = useUndoRequest()

  useEffect(() => {
    if (!request) return
    const id = setTimeout(() => dismissUndo(request.key), VISIBLE_MS)
    return () => clearTimeout(id)
  }, [request])

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+var(--safe-bottom))] z-50 mx-auto max-w-lg">
      <AnimatePresence>
        {request && (
          <motion.div
            key={request.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto flex items-center gap-3 rounded-xl bg-fg py-1.5 pr-1.5 pl-4 text-bg shadow-lg"
          >
            <span className="min-w-0 flex-1 truncate">{request.message}</span>
            <button
              type="button"
              onClick={runUndo}
              className="h-10 rounded-lg px-3 font-semibold text-accent focus-visible:outline-2 focus-visible:outline-accent"
            >
              {t('common.undo')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
