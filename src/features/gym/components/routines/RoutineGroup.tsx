import { Copy, FolderInput, ListPlus, Pencil, Plus, Trash2 } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useUid } from '@/features/auth'
import { askConfirm, MENU_ICON, MenuItem, MenuSection, PopupMenu } from '@/ui'
import { createRoutine, deleteRoutine, updateRoutine, writeDayMove } from '../../data/gymRepo'
import { copyDays, duplicateDay, moveDay, newDay, nextDayName, reorderById } from '../../routines/routineLogic'
import type { Routine, RoutineDay } from '../../types'
import { SortableList } from '../exercise/exercise-card/SortableList'
import { FullScreenLayer } from '../shell/FullScreenLayer'
import { DayCard } from './DayCard'
import { DayEditor } from './DayEditor'
import { RoutineHeader } from './RoutineHeader'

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
  const uid = useUid()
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
    const ok = await askConfirm({ title: `Delete routine "${routine.name}"?`, message: 'All its days are deleted too.', confirmLabel: 'Delete Routine', tone: 'danger' })
    if (ok) deleteRoutine(uid, routine.id)
  }
  const removeDay = async (day: RoutineDay) => {
    const ok = await askConfirm({ title: `Delete day "${day.name}"?`, confirmLabel: 'Delete Day', tone: 'danger' })
    if (ok) saveDays(routine.days.filter((d) => d.id !== day.id))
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
          <SortableList
            items={routine.days}
            label={`${routine.name} days`}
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
            <Plus className="size-5" aria-hidden /> Add day
          </button>
        </div>
      )}

      {draftDay && (
        <FullScreenLayer label={`New day in ${routine.name}`}>
          <div className="px-4">
            <DayEditor key={draftDay.id} routine={routine} day={draftDay} isNew onClose={() => setDraftDay(null)} />
          </div>
        </FullScreenLayer>
      )}

      {menu?.kind === 'routine' && (
        <PopupMenu x={menu.x} y={menu.y} label={`${routine.name} options`} onClose={() => setMenu(null)}>
          <MenuSection>
            <MenuItem icon={<Pencil className={MENU_ICON} aria-hidden />} onSelect={run(() => setRenaming(true))}>
              Rename
            </MenuItem>
            <MenuItem icon={<ListPlus className={MENU_ICON} aria-hidden />} onSelect={run(openAddDay)}>
              Add Day
            </MenuItem>
            <MenuItem icon={<Copy className={MENU_ICON} aria-hidden />} onSelect={run(() => createRoutine(uid, `${routine.name} (copy)`, copyDays(routine.days)))}>
              Duplicate
            </MenuItem>
            <MenuItem icon={<Trash2 className="size-4 shrink-0" aria-hidden />} danger onSelect={run(() => void removeRoutine())}>
              Delete
            </MenuItem>
          </MenuSection>
        </PopupMenu>
      )}
      {menu?.kind === 'day' && (
        <PopupMenu x={menu.x} y={menu.y} label={`${menu.day.name} options`} onClose={() => setMenu(null)}>
          <MenuSection>
            <MenuItem
              icon={<Pencil className={MENU_ICON} aria-hidden />}
              onSelect={run(() => onOpenDay(menu.day.id, true))}
            >
              Edit
            </MenuItem>
            <MenuItem icon={<Copy className={MENU_ICON} aria-hidden />} onSelect={run(() => copyOf(menu.day))}>
              Duplicate
            </MenuItem>
            <MenuItem
              icon={<Trash2 className="size-4 shrink-0" aria-hidden />}
              danger
              onSelect={run(() => void removeDay(menu.day))}
            >
              Delete
            </MenuItem>
          </MenuSection>
          {otherRoutines.length > 0 && (
            <MenuSection label="Move to">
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
