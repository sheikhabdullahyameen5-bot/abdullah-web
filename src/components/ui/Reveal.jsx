import { useEffect, useRef } from 'react'
import { onceInView } from '../../lib/inview.js'

/**
 * Scroll-triggered reveal (up, fade, scale, left, right, blur, clip).
 * Pure CSS transitions toggled by a shared IntersectionObserver — the browser
 * animates transform/opacity/filter on the compositor instead of JS per frame.
 * Same durations and easing as before (see [data-reveal] in index.css).
 */
export default function Reveal({ children, as: Tag = 'div', type = 'up', delay = 0, duration = 0.9, amount = 0.25, className = '', style, ...rest }) {
  const ref = useRef(null)
  useEffect(() => onceInView(ref.current, () => ref.current?.classList.add('is-in'), amount), [amount])
  return (
    <Tag ref={ref} data-reveal={type} className={className}
      style={{ '--rd': `${duration}s`, '--rdl': `${delay}s`, ...style }} {...rest}>
      {children}
    </Tag>
  )
}
