import { useRef } from 'react'

/**
 * Spotlight Card — a cursor-following light (stronger than the reference)
 * plus a matching lit border. Content stays fully readable.
 */
export default function SpotlightCard({ as: Tag = 'div', children, className = '', intensity = 0.22, size = 420, ...rest }) {
  const ref = useRef(null)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--sx', `${e.clientX - r.left}px`)
    ref.current.style.setProperty('--sy', `${e.clientY - r.top}px`)
  }
  return (
    <Tag ref={ref} onMouseMove={move} className={`group/spot relative isolate overflow-hidden rounded-[28px] border border-white/[0.08] bg-coal-900 transition-colors duration-500 hover:border-white/[0.14] ${className}`} {...rest}>
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{ background: `radial-gradient(${size}px circle at var(--sx) var(--sy), rgba(255,194,4,${intensity}), rgba(255,194,4,${intensity / 4}) 35%, transparent 65%)` }} />
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] p-px opacity-0 transition-opacity duration-500 [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] group-hover/spot:opacity-100"
        style={{ background: `radial-gradient(${size * 0.7}px circle at var(--sx) var(--sy), rgba(255,194,4,.9), transparent 60%)` }} />
      {children}
    </Tag>
  )
}
