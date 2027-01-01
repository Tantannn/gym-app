import { useTranslation } from '@/core/i18n'

// Same art as the launcher icon (scripts/gen-app-icon.mjs), so the native splash hands over to it smoothly.

/** Startup screen while sign-in state loads: the lifter presses the bar overhead, on a loop. */
export const AppLoader = () => {
  const { t } = useTranslation()

  return (
    <div role="status" className="flex h-full flex-col items-center justify-center gap-4 bg-bg">
      {/* Middle 72 units of the 108-unit adaptive-icon canvas: what launchers show. */}
      <svg viewBox="129 129 1674 1674" className="size-28 text-fg" fill="currentColor" aria-hidden>
        <path className="loader-arms" d="M888,889L752,777L678,616H604L668,825L801,986H940V889ZM1044,889L1180,777L1254,616H1328L1264,825L1131,986H992V889Z" />
        <path d="M888,889H1044L1131,986L1085,1171L1187,1546H1088L966,1262L844,1546H745L847,1171L801,986Z" />
        <circle cx={966} cy={760} r={97} />
        <path
          className="loader-press text-gold"
          d="M470,386h83v184h826v-184h83v414h-83v-184h-826v184h-83zM396,439h55v308h-55zM1481,439h55v308h-55zM322,490h55v206h-55zM1555,490h55v206h-55z"
        />
      </svg>
      <p className="text-sm font-medium tracking-wide text-muted">Lift Log</p>
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  )
}
