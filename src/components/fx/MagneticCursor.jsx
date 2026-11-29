import { useEffect, useRef } from 'react'
import { settings } from '../../data/brand.js'
import { useFinePointer, useReducedMotion } from '../../lib/hooks.js'

/**
 * Magnetic Cursor — a gold dot plus a springy ring. Over interactive elements
 * the ring expands and the element is gently pulled toward the pointer.
 * Desktop with a fine pointer only; never on touch devices or reduced motion.
 *
 * Performance: no React state per move (state lives in classes on the cursor
 * node), the frame loop runs only while the ring is catching up and stops when
 * the pointer rests, and element lookups happen only when the target changes.
 */
const INTERACTIVE = '[data-magnetic], a, button, [role="tab"], input, select, textarea, label'

export default function MagneticCursor() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const active = settings.showCustomCursor && fine && !reduce
  const root = useRef(null)
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    if (!active) return
    const html = document.documentElement
    html.classList.add('has-custom-cursor')
    const R = root.current
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0
    let lastTarget = null, magnet = null, magRect = null

    const release = (el) => { if (el) { el.style.translate = ''; el.style.transition = 'translate .45s cubic-bezier(.16,1,.3,1)' } }
    const tick = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18
      dot.current.style.transform = `translate3d(${x}px,${y}px,0)`
      ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.3) raf = requestAnimationFrame(tick)
      else raf = 0 // settled: stop until the pointer moves again
    }
    const move = (e) => {
      x = e.clientX; y = e.clientY
      if (e.target !== lastTarget) {
        lastTarget = e.target
        const el = e.target.closest?.(INTERACTIVE)
        const mag = el?.closest('[data-magnetic]') || null
        if (mag !== magnet) { release(magnet); magnet = mag; magRect = mag ? mag.getBoundingClientRect() : null }
        R.classList.toggle('is-hover', !!el)
      }
      if (magnet) {
        if (!magRect) magRect = magnet.getBoundingClientRect()
        const dx = (x - (magRect.left + magRect.width / 2)) * 0.22, dy = (y - (magRect.top + magRect.height / 2)) * 0.3
        magnet.style.transition = 'translate .2s ease-out'
        magnet.style.translate = `${Math.max(-12, Math.min(12, dx))}px ${Math.max(-8, Math.min(8, dy))}px`
      }
      R.classList.remove('is-hidden')
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onScroll = () => { magRect = null } // element moved under the pointer
    const down = () => R.classList.add('is-down')
    const up = () => R.classList.remove('is-down')
    const leave = () => { release(magnet); magnet = null; lastTarget = null; R.classList.add('is-hidden') }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf); release(magnet)
      html.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move); window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
    }
  }, [active])

  if (!active) return null
  return (
    <div ref={root} aria-hidden="true" className="cursor-root is-hidden pointer-events-none fixed inset-0 z-[120] transition-opacity duration-300">
      <div ref={ring} className="absolute left-0 top-0 will-change-transform"><div className="cursor-ring" /></div>
      <div ref={dot} className="absolute left-0 top-0 will-change-transform"><div className="cursor-dot" /></div>
    </div>
  )
}
