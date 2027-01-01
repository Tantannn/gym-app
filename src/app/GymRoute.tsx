import { getRouteApi, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { GymPage, ImportNoteDialog } from '@/features/gym'
import { ConfirmHost, UndoHost } from '@/ui'
import { SettingsPage } from './settings/SettingsPage'

const route = getRouteApi('/')

export const GymRoute = () => {
  const { tab, routine, day, edit, month } = route.useSearch()
  const navigate = route.useNavigate()
  const { history } = useRouter()

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [importingNote, setImportingNote] = useState(false)

  return (
    <>
      <GymPage
        tab={tab}
        location={{ routineId: routine, dayId: day, editing: edit, reportMonth: month }}
        onNavigate={(nextTab, loc, opts) =>
          void navigate({
            search: { tab: nextTab, routine: loc?.routineId, day: loc?.dayId, edit: loc?.editing || undefined, month: loc?.reportMonth },
            replace: opts?.replace,
          })
        }
        // Like the system back: return to the page that opened this one; after a reload there is none, so go up.
        onBack={(fallback) => (history.canGoBack() ? history.back() : fallback())}
        onMenu={() => setSettingsOpen(true)}
      />
      {settingsOpen && (
        <SettingsPage
          onClose={() => setSettingsOpen(false)}
          onImportNote={() => {
            setSettingsOpen(false)
            setImportingNote(true)
          }}
        />
      )}
      {importingNote && (
        <ImportNoteDialog
          onClose={() => setImportingNote(false)}
          onImported={(routine, day) => void navigate({ search: { tab: 'workout', routine, day } })}
        />
      )}
      <ConfirmHost />
      <UndoHost />
    </>
  )
}
