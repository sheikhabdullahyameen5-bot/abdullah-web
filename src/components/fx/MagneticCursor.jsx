import { useEffect, useRef, useState } from 'react'
import { settings } from '../../data/brand.js'
import { useFinePointer, useReducedMotion } from '../../lib/hooks.js'

/**
 * Magnetic Cursor — a gold dot plus a springy ring. Over interactive elements
 * the ring expands and the element is gently pulled toward the pointer.
 * Desktop with a fine pointer only; never on touch devices or reduced motion.
 */
export default function MagneticCursor() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const active = settings.showCustomCursor && fine && !reduce
  const dot = useRef(null)
  const ring = useRef(null)
  const [state, setState] = useState({ hover: false, down: false, hidden: true })

  useEffect(() => {
    if (!active) return
    document.documentElement.classList.add('has-custom-cursor')
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0, target = null

    const release = (el) => { if (el) { el.style.translate = ''; el.style.transition = 'translate .45s cubic-bezier(.16,1,.3,1)' } }
    const move = (e) => {
      x = e.clientX; y = e.clientY
      const el = e.target.closest?.('[data-magnetic], a, button, [role="tab"], input, select, textarea, label')
      const mag = el?.closest('[data-magnetic]')
      if (mag !== target) { release(target); target = mag }
      if (mag) {
        const r = mag.getBoundingClientRect()
        const dx = (x - (r.left + r.width / 2)) * 0.22, dy = (y - (r.top + r.height / 2)) * 0.3
        mag.style.transition = 'translate .2s ease-out'
        mag.style.translate = `${Math.max(-12, Math.min(12, dx))}px ${Math.max(-8, Math.min(8, dy))}px`
      }
      setState((s) => (s.hover === !!el && !s.hidden ? s : { ...s, hover: !!el, hidden: false }))
    }
    const tick = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`
      raf = requestAnimationFrame(tick)
    }
    const down = () => setState((s) => ({ ...s, down: true }))
    const up = () => setState((s) => ({ ...s, down: false }))
    const leave = () => { release(target); target = null; setState((s) => ({ ...s, hidden: true })) }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf); release(target)
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
    }
  }, [active])

  if (!active) return null
  const ringSize = state.hover ? 64 : 36
  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[120] transition-opacity duration-300 ${state.hidden ? 'opacity-0' : 'opacity-100'}`}>
      <div ref={ring} className="absolute left-0 top-0 will-change-transform">
        <div className={`-translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-300 ease-out ${state.hover ? 'border-gold/80 bg-gold/10' : 'border-white/40'}`}
          style={{ width: ringSize, height: ringSize, scale: state.down ? '0.85' : '1' }} />
      </div>
      <div ref={dot} className="absolute left-0 top-0 will-change-transform">
        <div className={`-translate-x-1/2 -translate-y-1/2 rounded-full bg-gold transition-all duration-200 ${state.hover ? 'h-1.5 w-1.5' : 'h-2 w-2'}`} />
      </div>
    </div>
  )
}
