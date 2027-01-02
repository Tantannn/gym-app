import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { assertNever } from '@/core/assertNever'
import { UpdateBanner } from '@/core/update/UpdateBanner'
import { useUid } from '@/features/auth'
import { useFinishReminder } from '../alerts/useFinishReminder'
import { useWorkoutNotification } from '../alerts/useWorkoutNotification'
import { keepPhotosDownloaded } from '../exercise/photoCache'
import { useExerciseNotesSync } from '../data/useGymData'
import { useActiveSession } from '../workout/activeSessionStore'
import type { SessionSource } from '../workout/sessionLogic'
import type { GymLocation, GymTab } from '../types'
import { GymPanel } from './GymPanel'
import { WorkoutDetail } from '../log/history/WorkoutDetail'
import { ExerciseDetailHost } from '../exercise/detail/ExerciseDetailHost'
import { HomePanel } from './tabs/HomePanel'
import { ProfilePanel } from '../profile/ProfilePanel'
import { MonthReport } from '../profile/report/MonthReport'
import { MiniWorkoutBar } from '../workout/session/MiniWorkoutBar'
import { BottomNav } from './BottomNav'
import { KeepScroll } from './scroll-memory/KeepScroll'
import { createScrollMemory } from './scroll-memory/scrollMemory'
import { useKeepAwake } from '../workout/settings/useKeepAwake'
import { useWorkoutPrefs } from '../workout/settings/workoutPrefs'
import { useStartWorkout } from '../workout/useStartWorkout'
import { WorkoutPanel } from './tabs/WorkoutPanel'

type Props = {
  readonly tab: GymTab
  readonly location: GymLocation
  /** `replace` for in-page changes (report month) that shouldn't add a back step. */
  readonly onNavigate: (tab: GymTab, location?: GymLocation, opts?: { readonly replace?: boolean }) => void
  /** History back; `fallback` when there is nothing to go back to (e.g. after a reload). */
  readonly onBack: (fallback: () => void) => void
  /** Opens the settings. */
  readonly onMenu: () => void
}

export const GymPage = ({ tab, location, onNavigate, onBack, onMenu }: Props) => {
  const uid = useUid()
  const session = useActiveSession(uid)
  useExerciseNotesSync()
  useFinishReminder(session)
  useWorkoutNotification(uid, session)
  const { keepAwake } = useWorkoutPrefs()
  useKeepAwake(keepAwake && session !== null)
  const startWorkout = useStartWorkout(uid)

  // Not in the URL on purpose: after a reload the running workout opens full screen again.
  const [sessionOpen, setSessionOpen] = useState(true)
  // The workout just finished: shown as that day's page over Home.
  const [finishedId, setFinishedId] = useState<string | null>(null)

  const [scrollMemory] = useState(createScrollMemory)

  const page = tab === 'profile' && location.reportMonth ? 'report' : tab
  const minimized = session !== null && !sessionOpen

  // Full-size exercise photos for offline use: once, on Wi-Fi, in the background.
  useEffect(() => keepPhotosDownloaded(), [])

  const start = async (source: SessionSource | null) => {
    const result = await startWorkout(source)
    setSessionOpen(true)
    if (result === 'started') onNavigate('workout')
  }

  const openReport = (month: string) => {
    scrollMemory.toTop('report')
    onNavigate('profile', { reportMonth: month })
  }

  const selectTab = (next: GymTab) => {
    if (next === tab) scrollMemory.toTop(next)
    onNavigate(next)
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
          <ProfilePanel onSettings={onMenu} onOpenReport={openReport} />
        )
      default:
        return assertNever(tab)
    }
  })()

  return (
    <MotionConfig reducedMotion="user">
      <section className="pt-safe flex min-w-0 flex-1 flex-col">
        <UpdateBanner />
        <div ref={(el) => scrollMemory.attach(el)} className="relative flex-1 overflow-y-auto px-4">
          <div className={minimized ? 'pb-28' : 'pb-8'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <KeepScroll key={page} memory={scrollMemory} page={page} />
                {panel}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="relative shrink-0">
          {minimized && (
            <div className="absolute inset-x-0 bottom-full z-20">
              <MiniWorkoutBar session={session} onOpen={() => setSessionOpen(true)} />
            </div>
          )}
          <BottomNav tab={tab} onSelect={selectTab} />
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
          scrollMemory.toTop('home')
          onNavigate('home')
          setFinishedId(id)
        }}
      />
      {finishedId && <WorkoutDetail workoutId={finishedId} onClose={() => setFinishedId(null)} />}
      <ExerciseDetailHost />
    </MotionConfig>
  )
}
