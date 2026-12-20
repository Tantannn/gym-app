import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// First: sets <html lang> and the language before any screen or module-level text.
import './core/i18n'
import { router } from './app/router'
import { initBackButton } from './core/backButton'
import { initRipple } from './core/ripple'
import './index.css'

const queryClient = new QueryClient()
initBackButton()
initRipple()

const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('index.html is missing #root')

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
