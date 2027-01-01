import type { ComponentType } from 'react'
import type { Holiday } from '../holidayLogic'
import { Lifter } from '../lifter/Lifter'
import { ChristmasScene } from './ChristmasScene'
import { HalloweenScene } from './HalloweenScene'
import { LunarNewYearScene } from './LunarNewYearScene'
import { MidAutumnScene } from './MidAutumnScene'
import { NewYearScene } from './NewYearScene'

const SCENE = {
  christmas: ChristmasScene,
  newYear: NewYearScene,
  lunarNewYear: LunarNewYearScene,
  midAutumn: MidAutumnScene,
  halloween: HalloweenScene,
} as const satisfies Record<Holiday, ComponentType>

type Props = {
  readonly holiday: Holiday
  /** Which set the lifter is on; a new number starts another. null = scenery only. */
  readonly set: number | null
}

/** The holiday's picture, always filling its box from the ground up. Scene colours are CSS light-dark(day, night). */
export const Scene = ({ holiday, set }: Props) => {
  const Backdrop = SCENE[holiday]

  return (
    <svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMax slice" aria-hidden className="absolute inset-0 size-full">
      <Backdrop />
      {set !== null && (
        <g transform="translate(204 71) scale(1.5)">
          <Lifter key={set} holiday={holiday} />
        </g>
      )}
    </svg>
  )
}
