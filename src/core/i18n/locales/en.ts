import { app } from './en/app'
import { common } from './en/common'
import { exerciseCard } from './en/exerciseCard'
import { holiday } from './en/holiday'
import { history } from './en/history'
import { progress } from './en/progress'
import { picker } from './en/picker'
import { recap } from './en/recap'
import { routines } from './en/routines'
import { settings } from './en/settings'
import { workout } from './en/workout'

/** The reference locale: every other one must have exactly these keys (checked by `Translation`). */
export const en = { app, common, workout, exerciseCard, picker, routines, history, holiday, progress, recap, settings }

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> }
export type Translation = Strings<typeof en>
