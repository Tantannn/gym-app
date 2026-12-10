import type { ReactNode } from 'react'
import { LoginPage, useAuthState } from '@/features/auth'

export const RootGate = ({ children }: { readonly children: ReactNode }) => {
  const auth = useAuthState()
  switch (auth.status) {
    case 'loading':
      return <p className="p-8 text-center text-muted">Loading…</p>
    case 'signedOut':
      return <LoginPage />
    case 'signedIn':
      return <div className="flex h-full">{children}</div>
  }
}
