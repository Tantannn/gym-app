import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useState } from 'react'
import { useUid } from '@/features/auth'
import { askConfirm } from '@/ui'
import { useFinishReminder } from '../alerts/useFinishReminder'
import { ensureNotificationPermission } from '../alerts/notifications'
import { getActiveSession, setActiveSession, useActiveSession } from '../session/activeSessionStore'
import { startSession, type SessionSource } from '../session/sessionLogic'
import type { GymLocation, GymTab } from '../types'
import { GymPanel } from './GymPanel'
import { WorkoutDetail } from './history/WorkoutDetail'
import { HomePanel } from './HomePanel'
import { ProfilePanel } from './profile/ProfilePanel'
import { MiniWorkoutBar } from './session/MiniWorkoutBar'
import { BottomNav } from './shell/BottomNav'
import { WorkoutPanel } from './WorkoutPanel'

type Props = {
  readonly tab: GymTab
  readonly location: GymLocation
  readonly onNavigate: (tab: GymTab, location?: GymLocation) => void
  /** Opens the account sheet (theme, sign out). */
  readonly onMenu: () => void
}

export const GymPage = ({ tab, location, onNavigate, onMenu }: Props) => {
  const uid = useUid()
  const session = useActiveSession(uid)
  useFinishReminder(session)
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
        return <ProfilePanel onSettings={onMenu} />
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
        onCloseDay={() => onNavigate(tab)}
        onFinished={(id) => {
          onNavigate('home')
          setFinishedId(id)
        }}
      />
      {finishedId && <WorkoutDetail workoutId={finishedId} onClose={() => setFinishedId(null)} />}
    </MotionConfig>
  )
}
