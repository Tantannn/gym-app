import { askConfirm } from '@/ui'
import { t } from '@/core/i18n'
import { alreadyAdded } from '../exerciseLogic'
import type { ExerciseRef } from '../../types'

/**
 * Asks before adding exercises the list already has. Resolves to the picks to add: all of them on
 * "Add Anyway", only the new ones otherwise. Call after the picker closes: its modal <dialog> sits
 * above the confirm drawer.
 */
export const confirmDuplicatePicks = async <T extends ExerciseRef,>(picks: readonly T[], existing: readonly ExerciseRef[]): Promise<readonly T[]> => {
  const dupes = alreadyAdded(picks, existing)
  if (dupes.length === 0) return picks
  const names = dupes.map((d) => d.name).join(', ')
  const again = await askConfirm({
    title: t('workout.duplicates.title'),
    message: t('workout.duplicates.message', { names, count: dupes.length }),
    confirmLabel: t('workout.duplicates.addAnyway'),
    cancelLabel: dupes.length === picks.length ? t('common.cancel') : t('workout.duplicates.skipDuplicates'),
  })
  return again ? picks : picks.filter((p) => !dupes.includes(p))
}
