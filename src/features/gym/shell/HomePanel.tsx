import { WorkoutFeed } from '../log/history/WorkoutFeed'
import { PageHeader } from './PageHeader'

export const HomePanel = () => (
  <>
    <PageHeader title="Home" />
    <WorkoutFeed />
  </>
)
