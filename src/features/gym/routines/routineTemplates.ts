import type { RoutineDay } from '../types'
import { newDay } from './routineLogic'

/** Starting points for a new routine: named days only, the user adds exercises. */
export const ROUTINE_TEMPLATES = [
  { id: 'blank', name: 'Blank', days: ['Day 1'] },
  { id: 'ppl', name: 'Push/Pull/Legs', days: ['Push', 'Pull', 'Legs'] },
  { id: 'upperLower', name: 'Upper/Lower', days: ['Upper', 'Lower'] },
  { id: 'fullBody', name: 'Full body', days: ['Full body A', 'Full body B', 'Full body C'] },
] as const

export type RoutineTemplate = (typeof ROUTINE_TEMPLATES)[number]
export type RoutineTemplateId = RoutineTemplate['id']

export const templateDays = (template: RoutineTemplate, newId?: () => string): RoutineDay[] =>
  template.days.map((name) => newDay(name, newId))

/** Typed name wins; empty falls back to the template's name ("New routine" for blank). */
export const routineNameFor = (typed: string, template: RoutineTemplate): string =>
  typed.trim() || (template.id === 'blank' ? 'New routine' : template.name)
