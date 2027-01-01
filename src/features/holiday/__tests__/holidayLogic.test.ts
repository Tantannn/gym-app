import { describe, expect, it } from 'vitest'
import { holidayOn } from '../holidayLogic'

const on = (y: number, m: number, d: number) => holidayOn(new Date(y, m - 1, d, 23, 59))

describe('holidayOn', () => {
  it('celebrates Christmas from Dec 10 to the end of the year', () => {
    expect([on(2026, 12, 9), on(2026, 12, 10), on(2026, 12, 31)]).toEqual([null, 'christmas', 'christmas'])
  })

  it('celebrates New Year from Jan 1 to 3', () => {
    expect([on(2027, 1, 1), on(2027, 1, 3), on(2027, 1, 4)]).toEqual(['newYear', 'newYear', null])
  })

  it('celebrates Lunar New Year a week either side of its moving date', () => {
    expect([on(2027, 1, 29), on(2027, 1, 30), on(2027, 2, 13), on(2027, 2, 14)]).toEqual([null, 'lunarNewYear', 'lunarNewYear', null])
    expect([on(2028, 1, 18), on(2028, 1, 19), on(2028, 2, 2), on(2028, 2, 3)]).toEqual([null, 'lunarNewYear', 'lunarNewYear', null])
  })

  it('celebrates Mid-Autumn from a week before to the day after', () => {
    expect([on(2027, 9, 7), on(2027, 9, 8), on(2027, 9, 16), on(2027, 9, 17)]).toEqual([null, 'midAutumn', 'midAutumn', null])
  })

  it('celebrates Halloween in the last week of October', () => {
    expect([on(2027, 10, 24), on(2027, 10, 25), on(2027, 10, 31), on(2027, 11, 1)]).toEqual([null, 'halloween', 'halloween', null])
  })

  it('has no theme on ordinary days or past the end of the table', () => {
    expect(on(2027, 7, 1)).toBeNull()
    expect(on(2040, 2, 12)).toBeNull()
  })
})
