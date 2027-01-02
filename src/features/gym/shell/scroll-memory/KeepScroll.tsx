import { useLayoutEffect } from 'react'
import type { ScrollMemory, ScrollPage } from './scrollMemory'

type Props = { readonly memory: ScrollMemory; readonly page: ScrollPage }

/** Render next to a page's content, keyed by page: restores its scroll on mount, saves it on unmount. */
export const KeepScroll = ({ memory, page }: Props) => {
  useLayoutEffect(() => {
    memory.show(page)
    return () => memory.hide(page)
  }, [memory, page])

  return null
}
