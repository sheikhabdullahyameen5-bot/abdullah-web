import { useCallback, useRef, useState } from 'react'
import { useFinePointer, useReducedMotion } from './hooks.js'

/**
 * Premium heading hover: scale + gold/white glow + cursor-reactive halftone
 * texture inside the letters. Pointer updates are coalesced to one per frame
 * and written as non-inherited inline styles on the two decoration layers only
 * (never on the heading itself), so the text subtree is not re-styled.
 * The halftone copy is created lazily on first hover (fewer DOM nodes at load).
 */
export function useHalftone(enabled = true) {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const active = enabled && fine && !reduce
  const [armed, setArmed] = useState(false)
  const layer = useRef(null)
  const halo = useRef(null)
  const pos = useRef({ x: 0, y: 0, raf: 0 })

  const write = useCallback(() => {
    pos.current.raf = 0
    const { x, y } = pos.current
    const L = layer.current, H = halo.current
    if (L) {
      // dots drift against the cursor (parallax) and cluster around it via the mask
      const px = -x * 0.08, py = -y * 0.08
      L.style.backgroundPosition = `${px}px ${py}px, ${px + 4.5}px ${py + 4.5}px, ${px * 1.6 + 2}px ${py * 1.6 + 11}px, ${x - 170}px ${y - 170}px`
      L.style.webkitMaskPosition = L.style.maskPosition = `${x - 330}px ${y - 330}px`
    }
    if (H) H.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`
  }, [])

  const onPointerMove = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect()
    // undo the hover scale so coordinates map to the unscaled layers
    const s = r.width / e.currentTarget.offsetWidth || 1
    pos.current.x = (e.clientX - r.left) / s; pos.current.y = (e.clientY - r.top) / s
    if (!pos.current.raf) pos.current.raf = requestAnimationFrame(write)
  }, [write])

  const onPointerEnter = useCallback((e) => { if (!armed) setArmed(true); onPointerMove(e) }, [armed, onPointerMove])

  if (!active) return { active: false, props: {}, armed: false, layer, halo }
  return { active: true, armed, layer, halo, props: { onPointerEnter, onPointerMove } }
}
