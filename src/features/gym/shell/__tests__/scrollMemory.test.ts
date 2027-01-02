import { describe, expect, it, vi } from 'vitest'
import { createScrollMemory } from '../scroll-memory/scrollMemory'

const setup = () => {
  const scroller = { scrollTop: 0, scrollTo: vi.fn() }
  const memory = createScrollMemory()
  memory.attach(scroller as unknown as HTMLElement)
  return { scroller, memory }
}

describe('createScrollMemory', () => {
  it('gives each page its own position', () => {
    const { scroller, memory } = setup()
    memory.show('home')
    scroller.scrollTop = 300
    memory.hide('home')
    memory.show('workout')
    expect(scroller.scrollTop).toBe(0)
    scroller.scrollTop = 50
    memory.hide('workout')
    memory.show('home')
    expect(scroller.scrollTop).toBe(300)
  })

  it('scrolls the page on screen to the top', () => {
    const { scroller, memory } = setup()
    memory.show('home')
    memory.toTop('home')
    expect(scroller.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('makes a page that is not on screen open at the top', () => {
    const { scroller, memory } = setup()
    memory.show('home')
    scroller.scrollTop = 300
    memory.hide('home')
    memory.show('workout')
    memory.toTop('home')
    expect(scroller.scrollTo).not.toHaveBeenCalled()
    memory.hide('workout')
    memory.show('home')
    expect(scroller.scrollTop).toBe(0)
  })
})
