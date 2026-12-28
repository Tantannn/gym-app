import { t } from '@/core/i18n'
import type { RoutineDay } from '../../types'
import { newDay } from '../routineLogic'

/** Starting points for a new routine: named days only, the user adds exercises. Names are i18n keys, translated when used. */
export const ROUTINE_TEMPLATES = [
  { id: 'blank', name: 'routines.templates.blank', days: ['workout.saveRoutine.firstDay'] },
  { id: 'ppl', name: 'routines.templates.ppl', days: ['routines.templateDays.push', 'routines.templateDays.pull', 'routines.templateDays.legs'] },
  { id: 'upperLower', name: 'routines.templates.upperLower', days: ['routines.templateDays.upper', 'routines.templateDays.lower'] },
  {
    id: 'fullBody',
    name: 'routines.templates.fullBody',
    days: ['routines.templateDays.fullBodyA', 'routines.templateDays.fullBodyB', 'routines.templateDays.fullBodyC'],
  },
] as const

export type RoutineTemplate = (typeof ROUTINE_TEMPLATES)[number]
export type RoutineTemplateId = RoutineTemplate['id']

/** Day names are stored data: translated once, at creation. */
export const templateDays = (template: RoutineTemplate, newId?: () => string): RoutineDay[] =>
  template.days.map((key) => newDay(t(key), newId))

export const templateName = (template: RoutineTemplate): string => t(template.name)

/** Typed name wins; empty falls back to the template's name ("New routine" for blank). */
export const routineNameFor = (typed: string, template: RoutineTemplate): string =>
  typed.trim() || (template.id === 'blank' ? t('routines.names.newRoutine') : templateName(template))
