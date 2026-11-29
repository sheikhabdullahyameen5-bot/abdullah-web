import { useEffect, useRef, useState } from 'react'

/** For CSS-animated backgrounds: returns [ref, paused] — paused while off screen. */
export default function useInViewPause() {
  const ref = useRef(null)
  const [paused, setPaused] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting), { rootMargin: '150px' })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return [ref, paused]
}
