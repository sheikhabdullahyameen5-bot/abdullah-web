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
  const inner = useRef(null)
  useEffect(() => onceInView(ref.current, () => (inner.current || ref.current)?.classList.add('is-in'), amount), [amount])
  // A fully clipped element never reports as visible, so for the clip style the
  // observer watches an unclipped outer wrapper and the wipe happens inside it.
  if (type === 'clip') {
    return (
      <Tag ref={ref} className={className} style={style} {...rest}>
        <div ref={inner} data-reveal="clip" style={{ '--rd': `${duration}s`, '--rdl': `${delay}s` }}>{children}</div>
      </Tag>
    )
  }
  return (
    <Tag ref={ref} data-reveal={type} className={className}
      style={{ '--rd': `${duration}s`, '--rdl': `${delay}s`, ...style }} {...rest}>
      {children}
    </Tag>
  )
}
