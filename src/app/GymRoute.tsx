import { getRouteApi } from '@tanstack/react-router'
import { useState } from 'react'
import { GymPage } from '@/features/gym'
import { ConfirmHost } from '@/ui'
import { AccountSheet } from './AccountSheet'

const route = getRouteApi('/')

export const GymRoute = () => {
  const { tab, routine, day } = route.useSearch()
  const navigate = route.useNavigate()
  const [accountOpen, setAccountOpen] = useState(false)

  return (
    <>
      <GymPage
        tab={tab}
        location={{ routineId: routine, dayId: day }}
        onNavigate={(nextTab, loc) => navigate({ search: { tab: nextTab, routine: loc?.routineId, day: loc?.dayId } })}
        onMenu={() => setAccountOpen(true)}
      />
      {accountOpen && <AccountSheet onClose={() => setAccountOpen(false)} />}
      <ConfirmHost />
    </>
  )
}
