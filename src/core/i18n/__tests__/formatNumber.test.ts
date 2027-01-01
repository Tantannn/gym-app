import { expect, it } from 'vitest'
import { formatNumber, t } from '..'

it('groups thousands and keeps short decimals', () => {
  expect([0, 72.5, 999, 1480, 1234567.891].map(formatNumber)).toEqual(['0', '72.5', '999', '1,480', '1,234,567.89'])
})

it('groups counts inside translations, but not years', () => {
  expect(t('progress.workoutCount', { count: 1200 })).toBe('1,200 workouts')
  expect(t('recap.title', { year: 2026 })).toContain('2026')
})
