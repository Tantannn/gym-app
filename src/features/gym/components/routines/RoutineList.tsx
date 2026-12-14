import { useUid } from '@/features/auth'
import { createRoutine, writeRoutineOrder } from '../../data/gymRepo'
import { reorderById } from '../../routines/routineLogic'
import type { SessionSource } from '../../session/sessionLogic'
import type { GymLocation, Routine } from '../../types'
import { SortableList } from '../exercise/exercise-card/SortableList'
import { NameQuickAdd } from './NameQuickAdd'
import { RoutineGroup } from './RoutineGroup'
import { useCollapsedRoutines } from './useCollapsedRoutines'

type Props = {
  readonly routines: readonly Routine[]
  readonly selected: GymLocation
  /** "New Routine" opened the name input. */
  readonly adding: boolean
  readonly onCloseAdd: () => void
  readonly onOpenDay: (routineId: string, dayId: string, editing?: boolean) => void
  readonly onStart: (source: SessionSource) => void
}

/** Routines as collapsible groups (task-section look), their days as rows. */
export const RoutineList = ({ routines, selected, adding, onCloseAdd, onOpenDay, onStart }: Props) => {
  const uid = useUid()
  const collapse = useCollapsedRoutines()

  return (
    <div className="space-y-4">
      {adding && (
        <NameQuickAdd
          label="New routine name"
          placeholder="Add routine, e.g. Push Pull Legs"
          onAdd={(name) => createRoutine(uid, name)}
          onClose={onCloseAdd}
        />
      )}
      {routines.length === 0 && !adding && (
        <p className="p-6 text-center text-muted">No routines yet. Tap New Routine to create one.</p>
      )}
      <SortableList
        items={routines}
        label="Routines"
        className="space-y-4"
        animation="none"
        onReorder={(activeId, overId) =>
          writeRoutineOrder(uid, reorderById(routines, activeId, overId).map((r) => r.id))
        }
        renderItem={(r, _i, handle) => (
          <RoutineGroup
            routine={r}
            otherRoutines={routines.filter((o) => o.id !== r.id)}
            handle={handle}
            selectedDayId={selected.routineId === r.id ? selected.dayId : undefined}
            collapsed={collapse.isCollapsed(r.id)}
            onCollapse={(value) => collapse.setCollapsed(r.id, value)}
            onCollapseOther={collapse.setCollapsed}
            onOpenDay={(dayId, editing) => onOpenDay(r.id, dayId, editing)}
            onStart={(day) => onStart({ routine: r, day })}
          />
        )}
      />
    </div>
  )
}
