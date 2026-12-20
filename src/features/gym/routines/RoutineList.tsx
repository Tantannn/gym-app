import { useTranslation } from '@/core/i18n'
import { useUid } from '@/features/auth'
import { writeRoutineOrder } from '../data/gymRepo'
import { reorderById } from './routineLogic'
import type { SessionSource } from '../workout/sessionLogic'
import type { GymLocation, Routine } from '../types'
import { SortableList } from '../exercise-card/SortableList'
import { RoutineGroup } from './RoutineGroup'
import { useCollapsedRoutines } from './useCollapsedRoutines'

type Props = {
  readonly routines: readonly Routine[]
  readonly selected: GymLocation
  readonly onOpenDay: (routineId: string, dayId: string, editing?: boolean) => void
  readonly onStart: (source: SessionSource) => void
}

/** Routines as collapsible groups (task-section look), their days as rows. */
export const RoutineList = ({ routines, selected, onOpenDay, onStart }: Props) => {
  const { t } = useTranslation()
  const uid = useUid()
  const collapse = useCollapsedRoutines()

  return (
    <div className="space-y-4">
      {routines.length === 0 && (
        <p className="p-6 text-center text-muted">{t('routines.list.empty')}</p>
      )}
      <SortableList
        items={routines}
        label={t('routines.list.label')}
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
