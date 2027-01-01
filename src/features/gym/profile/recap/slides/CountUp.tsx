import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect } from 'react'

const DURATION_SEC = 1.4

type Props = { readonly value: number; readonly format: (n: number) => string }

/** Counts from 0 up to `value` without re-rendering; screen readers get only the final number. */
export const CountUp = ({ value, format }: Props) => {
  const reduceMotion = useReducedMotion()
  const count = useMotionValue(0)
  const text = useTransform(count, (n) => format(Math.round(n)))

  useEffect(() => {
    const controls = animate(count, value, { duration: reduceMotion ? 0 : DURATION_SEC, delay: reduceMotion ? 0 : 0.3, ease: 'easeOut' })
    return () => controls.stop()
  }, [count, value, reduceMotion])

  return (
    <>
      <span className="sr-only">{format(value)}</span>
      <motion.span aria-hidden className="tabular-nums">
        {text}
      </motion.span>
    </>
  )
}
