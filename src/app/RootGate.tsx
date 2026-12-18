import type { ReactNode } from 'react'
import { LoginPage, useAuthState } from '@/features/auth'
import { AppLoader } from './AppLoader'

export const RootGate = ({ children }: { readonly children: ReactNode }) => {
  const auth = useAuthState()

  switch (auth.status) {
    case 'loading':
      return <AppLoader />
    case 'signedOut':
      return <LoginPage />
    case 'signedIn':
      return <div className="flex h-full">{children}</div>
  }
}
