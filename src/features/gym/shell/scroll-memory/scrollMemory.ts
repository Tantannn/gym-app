import type { GymTab } from '../../types'

/** What shares the page scroller: a tab, or the month report shown in place of the profile. */
export type ScrollPage = GymTab | 'report'

/** Remembers how far each page was scrolled while the app runs; all pages share one scroller. */
export const createScrollMemory = () => {
  const positions = new Map<ScrollPage, number>()
  let scroller: HTMLElement | null = null
  let shown: ScrollPage | null = null

  return {
    /** Call from the scroller's ref. Ignores null: React detaches a changed ref before pages are hidden. */
    attach: (el: HTMLElement | null) => {
      if (el) scroller = el
    },
    show: (page: ScrollPage) => {
      shown = page
      if (scroller) scroller.scrollTop = positions.get(page) ?? 0
    },
    /** Call while the page is still in the DOM: once it is gone, the browser has already cut the position. */
    hide: (page: ScrollPage) => {
      shown = null
      if (scroller) positions.set(page, scroller.scrollTop)
    },
    /** Scrolls the page up now, or makes it open at the top next time. */
    toTop: (page: ScrollPage) => {
      if (page === shown) scroller?.scrollTo({ top: 0, behavior: 'smooth' })
      else positions.delete(page)
    },
  }
}

export type ScrollMemory = ReturnType<typeof createScrollMemory>
