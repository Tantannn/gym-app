import { Copy, Eraser, FolderInput, ListPlus, Pencil, Plus, StickyNote, Trash2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { useId, useState, type ReactNode } from 'react'
import { useUid } from '@/features/auth'
import { useTranslation } from '@/core/i18n'
import { askConfirm, MENU_ICON, MenuItem, MenuSection, PopupMenu, showUndo } from '@/ui'
import { createRoutine, deleteRoutine, updateRoutine, writeDayMove } from '../data/gymRepo'
import { gymKeys } from '../data/useGymData'
import { copyDays, duplicateDay, moveDay, newDay, nextDayName, patchDay, reorderById } from './routineLogic'
import type { Routine, RoutineDay } from '../types'
import { SortableList } from '../exercise-card/SortableList'
import { FullScreenLayer } from '../shell/FullScreenLayer'
import { DayCard } from './DayCard'
import { DayEditor } from './day-editor/DayEditor'
import { RoutineHeader } from './RoutineHeader'
import { askNote } from '../note/askNote'
import { NoteCard } from '../note/NoteCard'

type Props = {
  readonly routine: Routine
  /** Targets of the day menu's "Move to". */
  readonly otherRoutines: readonly Routine[]
  readonly handle: ReactNode
  /** Day open in the right panel, if it belongs to this routine. */
  readonly selectedDayId: string | undefined
  readonly collapsed: boolean
  readonly onCollapse: (collapsed: boolean) => void
  /** Opens the routine a day was moved into, so the day stays in sight. */
  readonly onCollapseOther: (routineId: string, collapsed: boolean) => void
  /** Details page; `editing` opens its editor directly (the day menu's Edit). */
  readonly onOpenDay: (dayId: string, editing?: boolean) => void
  readonly onStart: (day: RoutineDay) => void
}

type Menu =
  | { readonly kind: 'routine'; readonly x: number; readonly y: number }
  | { readonly kind: 'day'; readonly day: RoutineDay; readonly x: number; readonly y: number }

export const RoutineGroup = ({ routine, otherRoutines, handle, selectedDayId, collapsed, onCollapse, onCollapseOther, onOpenDay, onStart }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()
  const queryClient = useQueryClient()
  const listId = useId()

  // A new day lives only in its editor until Save.
  const [draftDay, setDraftDay] = useState<RoutineDay | null>(null)
  const [renaming, setRenaming] = useState(false)
  const [menu, setMenu] = useState<Menu | null>(null)

  const saveDays = (days: RoutineDay[]) => updateRoutine(uid, routine.id, { days })
  const openAddDay = () => {
    onCollapse(false)
    setDraftDay(newDay(nextDayName(routine.days)))
  }
  const removeRoutine = async () => {
    const ok = await askConfirm({
      title: t('routines.group.deleteRoutineTitle', { name: routine.name }),
      message: t('routines.group.deleteRoutineMessage'),
      confirmLabel: t('routines.group.deleteRoutine'),
      tone: 'danger',
    })
    if (ok) deleteRoutine(uid, routine.id)
  }
  const removeDay = async (day: RoutineDay) => {
    const ok = await askConfirm({ title: t('routines.group.deleteDayTitle', { name: day.name }), confirmLabel: t('routines.group.deleteDay'), tone: 'danger' })
    if (ok) saveDays(routine.days.filter((d) => d.id !== day.id))
  }
  const editDayNote = async (day: RoutineDay) => {
    const note = await askNote(t('routines.group.noteTitle', { name: day.name }), day.note ?? '')
    if (note !== null) saveDays(patchDay(routine.days, day.id, { note }))
  }
  const editRoutineNote = async () => {
    const note = await askNote(t('routines.group.noteTitle', { name: routine.name }), routine.note ?? '')
    if (note !== null) updateRoutine(uid, routine.id, { note })
  }
  // Remove at once, undo instead of confirm: a note is cheap to lose and quick to restore.
  const removeDayNote = (day: RoutineDay) => {
    const before = day.note ?? ''
    saveDays(patchDay(routine.days, day.id, { note: '' }))
    // Undo runs seconds later: patch the days as they are then (query cache), not as this render saw them.
    showUndo(t('routines.group.noteRemoved'), () => {
      const now = queryClient.getQueryData<Routine[]>(gymKeys.routines(uid))?.find((r) => r.id === routine.id)
      if (now) saveDays(patchDay(now.days, day.id, { note: before }))
    })
  }
  const removeRoutineNote = () => {
    const before = routine.note ?? ''
    updateRoutine(uid, routine.id, { note: '' })
    showUndo(t('routines.group.noteRemoved'), () => updateRoutine(uid, routine.id, { note: before }))
  }
  const copyOf = (day: RoutineDay) => {
    const days = duplicateDay(routine.days, day.id)
    if (days) saveDays(days)
  }
  const moveTo = (day: RoutineDay, target: Routine) => {
    const move = moveDay(routine, target, day.id)
    if (!move) return
    writeDayMove(uid, routine.id, move.fromDays, target.id, move.toDays)
    onCollapseOther(target.id, false)
  }
  const run = (action: () => void) => () => {
    setMenu(null)
    action()
  }

  return (
    <section aria-label={routine.name}>
      <RoutineHeader
        handle={handle}
        name={routine.name}
        collapsed={collapsed}
        controlsId={listId}
        onToggle={() => onCollapse(!collapsed)}
        onMenu={(x, y) => setMenu({ kind: 'routine', x, y })}
        menuOpen={menu?.kind === 'routine'}
        rename={
          renaming
            ? { onSave: (name) => updateRoutine(uid, routine.id, { name }), onDone: () => setRenaming(false) }
            : null
        }
      />
      {!collapsed && (
        <div id={listId} className="mt-1 space-y-3">
          {routine.note && <NoteCard note={routine.note} tone="routine" />}
          <SortableList
            items={routine.days}
            label={t('routines.group.days', { name: routine.name })}
            animation="none"
            onReorder={(activeId, overId) => saveDays(reorderById(routine.days, activeId, overId))}
            renderItem={(day, _i, handle) => (
              <DayCard
                day={day}
                handle={handle}
                selected={day.id === selectedDayId}
                onOpen={() => onOpenDay(day.id)}
                onStart={() => onStart(day)}
                onMenu={(x, y) => setMenu({ kind: 'day', day, x, y })}
              />
            )}
          />
          <button
            type="button"
            onClick={openAddDay}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-accent hover:bg-surface/50 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Plus className="size-5" aria-hidden /> {t('routines.group.addDayButton')}
          </button>
        </div>
      )}

      {draftDay && (
        <FullScreenLayer label={t('routines.group.newDayIn', { name: routine.name })}>
          <div className="px-4">
            <DayEditor key={draftDay.id} routine={routine} day={draftDay} isNew onClose={() => setDraftDay(null)} />
          </div>
        </FullScreenLayer>
      )}

      {menu?.kind === 'routine' && (
        <PopupMenu x={menu.x} y={menu.y} label={t('exerciseCard.menu.options', { name: routine.name })} onClose={() => setMenu(null)}>
          <MenuSection>
            <MenuItem icon={<Pencil className={MENU_ICON} aria-hidden />} onSelect={run(() => setRenaming(true))}>
              {t('routines.group.rename')}
            </MenuItem>
            <MenuItem icon={<ListPlus className={MENU_ICON} aria-hidden />} onSelect={run(openAddDay)}>
              {t('routines.group.addDay')}
            </MenuItem>
            <MenuItem icon={<StickyNote className={MENU_ICON} aria-hidden />} onSelect={run(() => void editRoutineNote())}>
              {routine.note ? t('routines.group.editNote') : t('routines.group.addNote')}
            </MenuItem>
            {routine.note && (
              <MenuItem icon={<Eraser className={MENU_ICON} aria-hidden />} onSelect={run(removeRoutineNote)}>
                {t('routines.group.removeNote')}
              </MenuItem>
            )}
            <MenuItem
              icon={<Copy className={MENU_ICON} aria-hidden />}
              onSelect={run(() => createRoutine(uid, t('routines.names.copy', { name: routine.name }), copyDays(routine.days)))}
            >
              {t('routines.group.duplicate')}
            </MenuItem>
            <MenuItem icon={<Trash2 className="size-4 shrink-0" aria-hidden />} danger onSelect={run(() => void removeRoutine())}>
              {t('common.delete')}
            </MenuItem>
          </MenuSection>
        </PopupMenu>
      )}
      {menu?.kind === 'day' && (
        <PopupMenu x={menu.x} y={menu.y} label={t('exerciseCard.menu.options', { name: menu.day.name })} onClose={() => setMenu(null)}>
          <MenuSection>
            <MenuItem
              icon={<Pencil className={MENU_ICON} aria-hidden />}
              onSelect={run(() => onOpenDay(menu.day.id, true))}
            >
              {t('common.edit')}
            </MenuItem>
            <MenuItem icon={<StickyNote className={MENU_ICON} aria-hidden />} onSelect={run(() => void editDayNote(menu.day))}>
              {menu.day.note ? t('routines.group.editNote') : t('routines.group.addNote')}
            </MenuItem>
            {menu.day.note && (
              <MenuItem icon={<Eraser className={MENU_ICON} aria-hidden />} onSelect={run(() => removeDayNote(menu.day))}>
                {t('routines.group.removeNote')}
              </MenuItem>
            )}
            <MenuItem icon={<Copy className={MENU_ICON} aria-hidden />} onSelect={run(() => copyOf(menu.day))}>
              {t('routines.group.duplicate')}
            </MenuItem>
            <MenuItem
              icon={<Trash2 className="size-4 shrink-0" aria-hidden />}
              danger
              onSelect={run(() => void removeDay(menu.day))}
            >
              {t('common.delete')}
            </MenuItem>
          </MenuSection>
          {otherRoutines.length > 0 && (
            <MenuSection label={t('routines.group.moveTo')}>
              {otherRoutines.map((r) => (
                <MenuItem key={r.id} icon={<FolderInput className={MENU_ICON} aria-hidden />} onSelect={run(() => moveTo(menu.day, r))}>
                  {r.name}
                </MenuItem>
              ))}
            </MenuSection>
          )}
        </PopupMenu>
      )}
    </section>
  )
}
