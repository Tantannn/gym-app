import { WorkoutFeed } from './history/WorkoutFeed'
import { PageHeader } from './shell/PageHeader'

export const HomePanel = () => (
  <>
    <PageHeader title="Home" />
    <WorkoutFeed />
  </>
)
