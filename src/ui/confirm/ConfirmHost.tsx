import { useState } from 'react'
import { Drawer } from 'vaul'
import { useBackHandler } from '@/core/backButton'
import { useTranslation } from '@/core/i18n'
import { settleConfirm, useConfirmRequest, type ConfirmOptions } from './confirmStore'

const BTN = 'h-12 w-full rounded-xl font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** Mount once at the app shell. Renders askConfirm() requests as a bottom sheet (swipe/tap outside = cancel). */
export const ConfirmHost = () => {
  const { t } = useTranslation()
  const request = useConfirmRequest()
  useBackHandler(() => settleConfirm(false), request !== null)

  // Keep the last options while the sheet animates out, so the text doesn't vanish mid-slide.
  const [shown, setShown] = useState<ConfirmOptions | null>(null)

  if (request && request !== shown) setShown(request)

  return (
    <Drawer.Root open={request !== null} onOpenChange={(open) => !open && settleConfirm(false)}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Drawer.Content className="pb-safe fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-3xl bg-surface px-4 pt-3 text-fg outline-none">
          <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-line" aria-hidden />
          <Drawer.Title className="text-center text-lg font-semibold">{shown?.title}</Drawer.Title>
          <Drawer.Description className={shown?.message ? 'mt-1 text-center text-muted' : 'sr-only'}>
            {shown?.message ?? shown?.title}
          </Drawer.Description>
          {shown?.content && <div className="mt-4">{shown.content}</div>}
          <div className="mt-6 space-y-2 pb-4">
            <button
              type="button"
              onClick={() => settleConfirm(true)}
              className={`${BTN} ${shown?.tone === 'danger' ? 'bg-danger/15 text-danger' : 'bg-accent text-white'}`}
            >
              {shown?.confirmLabel}
            </button>
            <button type="button" onClick={() => settleConfirm(false)} className={`${BTN} bg-surface-2`}>
              {shown?.cancelLabel ?? t('common.cancel')}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
