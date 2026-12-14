import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useUid } from '@/features/auth'
import { askConfirm } from '@/ui'
import { useFinishReminder } from '../alerts/useFinishReminder'
import { useWorkoutNotification } from '../alerts/useWorkoutNotification'
import { ensureNotificationPermission } from '../alerts/notifications'
import { keepPhotosDownloaded } from '../exercises/photoCache'
import { getActiveSession, setActiveSession, useActiveSession } from '../session/activeSessionStore'
import { startSession, type SessionSource } from '../session/sessionLogic'
import type { GymLocation, GymTab } from '../types'
import { GymPanel } from './GymPanel'
import { WorkoutDetail } from './log/history/WorkoutDetail'
import { HomePanel } from './HomePanel'
import { ProfilePanel } from './profile/ProfilePanel'
import { MonthReport } from './profile/report/MonthReport'
import { MiniWorkoutBar } from './workout/session/MiniWorkoutBar'
import { BottomNav } from './shell/BottomNav'
import { WorkoutPanel } from './WorkoutPanel'

type Props = {
  readonly tab: GymTab
  readonly location: GymLocation
  /** `replace` for in-page changes (report month) that shouldn't add a back step. */
  readonly onNavigate: (tab: GymTab, location?: GymLocation, opts?: { readonly replace?: boolean }) => void
  /** History back; `fallback` when there is nothing to go back to (e.g. after a reload). */
  readonly onBack: (fallback: () => void) => void
  /** Opens the account sheet (theme, sign out). */
  readonly onMenu: () => void
}

export const GymPage = ({ tab, location, onNavigate, onBack, onMenu }: Props) => {
  const uid = useUid()
  const session = useActiveSession(uid)
  useFinishReminder(session)
  useWorkoutNotification(uid, session)
  // Full-size exercise photos for offline use: once, on Wi-Fi, in the background.
  useEffect(() => keepPhotosDownloaded(), [])
  // Not in the URL on purpose: after a reload the running workout opens full screen again.
  const [sessionOpen, setSessionOpen] = useState(true)
  const minimized = session !== null && !sessionOpen
  // The workout just finished: shown as that day's page over Home.
  const [finishedId, setFinishedId] = useState<string | null>(null)

  const start = async (source: SessionSource | null) => {
    const busy =
      getActiveSession(uid) &&
      !(await askConfirm({
        title: 'Workout in progress',
        message: 'Discard it and start a new one?',
        confirmLabel: 'Discard and Start New',
        cancelLabel: 'Keep Current Workout',
        tone: 'danger',
      }))
    if (busy) {
      setSessionOpen(true)
      return
    }
    // Ask now, before the first rest alert needs it (Android 13+ prompt, once).
    void ensureNotificationPermission()
    setActiveSession(uid, startSession(source))
    setSessionOpen(true)
    onNavigate('workout')
  }

  const panel = (() => {
    switch (tab) {
      case 'workout':
        return <WorkoutPanel location={location} onOpen={(loc) => onNavigate('workout', loc)} onStart={(source) => void start(source)} />
      case 'home':
        return <HomePanel />
      case 'profile':
        return location.reportMonth ? (
          <MonthReport
            month={location.reportMonth}
            onMonth={(m) => onNavigate('profile', { reportMonth: m }, { replace: true })}
            onBack={() => onBack(() => onNavigate('profile'))}
          />
        ) : (
          <ProfilePanel onSettings={onMenu} onOpenReport={(m) => onNavigate('profile', { reportMonth: m })} />
        )
    }
  })()

  return (
    <MotionConfig reducedMotion="user">
      <section className="pt-safe flex min-w-0 flex-1 flex-col">
        <div className="relative flex-1 overflow-y-auto px-4">
          <div className={minimized ? 'pb-28' : 'pb-8'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {panel}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="relative shrink-0">
          {minimized && (
            <div className="absolute inset-x-0 bottom-full">
              <MiniWorkoutBar session={session} onOpen={() => setSessionOpen(true)} />
            </div>
          )}
          <BottomNav tab={tab} onSelect={(t) => onNavigate(t)} />
        </div>
      </section>
      <GymPanel
        location={location}
        sessionOpen={sessionOpen}
        onMinimize={() => setSessionOpen(false)}
        onBackFromDay={() => onBack(() => onNavigate(tab))}
        onEditDay={(loc) => onNavigate(tab, { ...loc, editing: true })}
        onCloseEditor={(loc) => onBack(() => onNavigate(tab, { ...loc, editing: false }))}
        onStartDay={(source) => void start(source)}
        onFinished={(id) => {
          onNavigate('home')
          setFinishedId(id)
        }}
      />
      {finishedId && <WorkoutDetail workoutId={finishedId} onClose={() => setFinishedId(null)} />}
    </MotionConfig>
  )
}
