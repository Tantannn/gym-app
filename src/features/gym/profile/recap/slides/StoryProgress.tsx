type Props = {
  readonly label: string
  readonly count: number
  readonly index: number
  readonly paused: boolean
  /** The current bar is full: time for the next slide. */
  readonly onFilled: () => void
}

/** One bar per slide; the current one fills up and is the story's timer (CSS: .story-fill). */
export const StoryProgress = ({ label, count, index, paused, onFilled }: Props) => (
  <div role="img" aria-label={label} className="flex gap-1">
    {Array.from({ length: count }, (_, i) => (
      <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-fg/30">
        {i < index && <span className="block size-full bg-fg" />}
        {i === index && <span data-paused={paused} onAnimationEnd={onFilled} className="story-fill block size-full bg-fg" />}
      </span>
    ))}
  </div>
)
