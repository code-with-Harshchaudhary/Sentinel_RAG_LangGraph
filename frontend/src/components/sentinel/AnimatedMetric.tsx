import { useEffect, useRef } from 'react'

/** Animate the visible count only; the accessible value is always the actual count. */
export default function AnimatedMetric({ value, active }: { value: number; active: boolean }) {
  const target = useRef<HTMLSpanElement>(null)
  const previous = useRef(0)
  useEffect(() => {
    const element = target.current
    if (!element) return
    const from = previous.current
    const update = (n: number) => {
      previous.current = n
      element.textContent = Math.round(n).toLocaleString()
    }
    if (!active || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches || from === value) {
      update(value)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 850)
      update(from + (value - from) * (1 - Math.pow(1 - t, 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, active])
  return <strong className="tabular-nums"><span className="sr-only">{value.toLocaleString()}</span><span ref={target} aria-hidden="true">{value.toLocaleString()}</span></strong>
}
