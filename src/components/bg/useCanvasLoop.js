import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../lib/scroll.js'

/**
 * Shared, performance-minded canvas loop for background effects.
 * - Renders only while the canvas is on screen and the tab is visible.
 * - Caps device-pixel-ratio (1.5) and tracks size with ResizeObserver; `scale`
 *   renders at a fixed fraction of CSS resolution for soft gradient effects.
 * - Reduced motion: draws one still frame and never animates.
 * `setup(ctx, w, h, mobile)` returns state; `draw(ctx, w, h, t, state)` paints a frame.
 */
export default function useCanvasLoop(setup, draw, { maxDpr = 1.5, scale } = {}) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = prefersReducedMotion()
    let w = 0, h = 0, dpr = 1, state = null, raf = 0, onScreen = false, start = performance.now()

    const resize = () => {
      // `scale` renders below CSS resolution (for soft, blurry effects that look identical when upscaled)
      dpr = scale || Math.min(window.devicePixelRatio || 1, maxDpr)
      w = canvas.clientWidth; h = canvas.clientHeight
      if (!w || !h) return
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      state = setup(ctx, w, h, w < 768)
      draw(ctx, w, h, reduce ? 0 : performance.now() - start, state, dpr)
    }
    const frame = (now) => { raf = 0; if (!state) return; draw(ctx, w, h, now - start, state, dpr); schedule() }
    const schedule = () => { if (!reduce && onScreen && !document.hidden && !raf) raf = requestAnimationFrame(frame) }
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0 }

    const ro = new ResizeObserver(resize); ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? schedule() : stop() }, { rootMargin: '40px' })
    io.observe(canvas)
    const vis = () => (document.hidden ? stop() : schedule())
    document.addEventListener('visibilitychange', vis)
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return ref
}
