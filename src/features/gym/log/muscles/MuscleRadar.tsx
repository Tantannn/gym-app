import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from 'recharts'
import { useTranslation } from '@/core/i18n'
import type { MuscleGroup } from '../../exercise/bodyRegions'
import type { GroupSets } from '../../exercise/muscleLogic'

type Props = {
  readonly current: readonly GroupSets[]
  /** Same groups over the period before; null hides the comparison (all time). */
  readonly previous: readonly GroupSets[] | null
}

const AXIS_TICK = { fill: 'var(--muted)', fontSize: 12 }

/** Spider chart of sets per muscle group; the previous period as a dashed outline behind. */
export const MuscleRadar = ({ current, previous }: Props) => {
  const { t } = useTranslation()

  const before = new Map<MuscleGroup, number>(previous?.map((g) => [g.group, g.sets]))
  const data = current.map((g) => ({ group: t(`progress.group.${g.group}`), current: g.sets, previous: before.get(g.group) ?? 0 }))

  return (
    // Decorative: the group list next to it carries the same numbers for screen readers.
    <div aria-hidden className="h-64 w-full">
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="group" tick={AXIS_TICK} />
          {previous && (
            <Radar
              dataKey="previous"
              stroke="var(--muted)"
              strokeDasharray="4 3"
              fill="var(--muted)"
              fillOpacity={0.1}
              isAnimationActive={false}
            />
          )}
          <Radar dataKey="current" stroke="var(--accent)" strokeWidth={2} fill="var(--accent)" fillOpacity={0.35} isAnimationActive={false} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
