import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router'
import { z } from 'zod'
import { gymTabSchema } from '@/features/gym'
import { GymRoute } from './GymRoute'
import { RootGate } from './RootGate'

const rootRoute = createRootRoute({
  component: () => (
    <RootGate>
      <Outlet />
    </RootGate>
  ),
})

/** Tab + open day live in the URL so a reload (or Android killing the WebView) returns to them. */
const gymRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: z.object({
    tab: gymTabSchema.catch('workout'),
    routine: z.string().optional().catch(undefined),
    day: z.string().optional().catch(undefined),
  }),
  component: GymRoute,
})

export const router = createRouter({ routeTree: rootRoute.addChildren([gymRoute]) })

declare module '@tanstack/react-router' {
  interface Register {
    readonly router: typeof router
  }
}
