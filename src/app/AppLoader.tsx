import { useTranslation } from '@/core/i18n'

// Same art as the launcher icon (scripts/gen-app-icon.mjs), so the native splash hands over to it smoothly.
const BLUE = '#1a8cff'
const LOG = '#8cc8ff'
const LOG_END = '#cfe7ff'
const RING = '#0b4f99'

const circle = (cx: number, cy: number, r: number) => `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0z`

/** Startup screen while sign-in state loads: the lifter presses the log overhead, on a loop. */
export const AppLoader = () => {
  const { t } = useTranslation()

  return (
    <div role="status" className="flex h-full flex-col items-center justify-center gap-4 bg-bg">
      {/* Middle 72 units of the 108-unit adaptive-icon canvas: what launchers show. */}
      <svg viewBox="18 18 72 72" className="size-28" aria-hidden>
        <g className="loader-press">
          <path fill={LOG} d="M33,28h40a6,6 0 0 1 0,12h-40a6,6 0 0 1 0,-12z" />
          <path fill={LOG_END} d={circle(73, 34, 6)} />
          <path fill="none" stroke={RING} strokeWidth={1.6} d={circle(73, 34, 3)} />
        </g>
        <path className="loader-arms" fill="none" stroke={BLUE} strokeWidth={5.5} strokeLinecap="round" d="M46,58L43,42M62,58L65,42" />
        <path fill={BLUE} d={circle(54, 50, 5.2)} />
        <path fill={BLUE} d="M48,57h12a3,3 0 0 1 3,3l-2,13h-14l-2,-13a3,3 0 0 1 3,-3z" />
        <path fill="none" stroke={BLUE} strokeWidth={6} strokeLinecap="round" d="M50,72L45,86M58,72L63,86" />
      </svg>
      <p className="text-sm font-medium tracking-wide text-muted">Lift Log</p>
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  )
}
