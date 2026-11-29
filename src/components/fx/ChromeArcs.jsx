import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../lib/scroll.js'

/**
 * Chrome Arcs — concentric metallic arcs with a slow travelling specular
 * light, drawn on canvas. Hero only. Pauses off-screen; static for reduced motion.
 */
export default function ChromeArcs({ className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = prefersReducedMotion()
    let w = 0, h = 0, raf = 0, visible = false, t0 = performance.now()
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduce) draw(0)
    }
    const arcs = Array.from({ length: 13 }, (_, i) => ({
      r: 0.36 + i * 0.075, width: i % 4 === 0 ? 14 : i % 3 === 0 ? 7 : 3 + (i % 2) * 2,
      start: Math.PI * (1.02 + (i % 3) * 0.04), end: Math.PI * (1.98 - (i % 4) * 0.035), gold: i % 5 === 2, speed: 0.6 + (i % 4) * 0.18,
    }))

    function draw(time) {
      ctx.clearRect(0, 0, w, h)
      mouse.x += (mouse.tx - mouse.x) * 0.04; mouse.y += (mouse.ty - mouse.y) * 0.04
      const mobile = w < 768
      const cx = w * (mobile ? 0.5 : 0.62) + (mouse.x - 0.5) * 30
      const cy = h * (mobile ? 1.02 : 1.08) + (mouse.y - 0.5) * 20
      const base = Math.max(w, h) * (mobile ? 0.95 : 0.78)
      for (const a of arcs) {
        const R = base * a.r
        const sweep = Math.sin(time * 0.00025 * a.speed + a.r * 6) * 0.5 + 0.5
        const g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy - R * 0.2)
        const hl = 0.15 + sweep * 0.7
        const tone = a.gold ? ['#3b2c00', '#c99700', '#ffe28a', '#ffc204', '#2a1f00'] : ['#0b0b0b', '#5a5a5a', '#f4f4f4', '#8a8a8a', '#0d0d0d']
        g.addColorStop(0, tone[0])
        g.addColorStop(Math.max(0, hl - 0.18), tone[1])
        g.addColorStop(hl, tone[2])
        g.addColorStop(Math.min(1, hl + 0.14), tone[3])
        g.addColorStop(1, tone[4])
        ctx.beginPath(); ctx.arc(cx, cy, R, a.start, a.end)
        ctx.strokeStyle = g; ctx.lineWidth = a.width; ctx.lineCap = 'round'
        ctx.globalAlpha = a.gold ? 0.6 : 0.42; ctx.stroke()
        // thin specular edge
        ctx.beginPath(); ctx.arc(cx, cy, R - a.width / 2 + 0.75, a.start, a.end)
        ctx.strokeStyle = a.gold ? 'rgba(255,226,138,.35)' : 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.8; ctx.globalAlpha = 1; ctx.stroke()
      }
      ctx.globalAlpha = 1
      // Readability overlays, baked into the same canvas (previously three extra
      // full-size layers composited over the canvas every frame):
      // radial-gradient(75% 65% at 22% 45%, rgba(0,0,0,.94), rgba(0,0,0,.55) 55%, transparent 80%)
      ctx.save(); ctx.translate(w * 0.22, h * 0.45); ctx.scale(w * 0.75, h * 0.65)
      let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, 'rgba(0,0,0,.94)'); g.addColorStop(0.55, 'rgba(0,0,0,.55)'); g.addColorStop(0.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g; ctx.fillRect(-0.8, -0.8, 1.6, 1.6); ctx.restore()
      // left wash: from-black/80 via-black/30 to-transparent, full width (half from 1024px)
      const lw = w >= 1024 ? w / 2 : w
      g = ctx.createLinearGradient(0, 0, lw, 0)
      g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(0.5, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g; ctx.fillRect(0, 0, lw, h)
      // bottom fade: 160px, transparent → black
      g = ctx.createLinearGradient(0, h - 160, 0, h)
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000')
      ctx.fillStyle = g; ctx.fillRect(0, h - 160, w, 160)
    }
    // Only keep a frame scheduled while the hero is on screen and the tab is visible.
    const loop = (now) => { raf = 0; draw(now - t0); schedule() }
    const schedule = () => { if (!reduce && visible && !document.hidden && !raf) raf = requestAnimationFrame(loop) }

    resize()
    window.addEventListener('resize', resize)
    const onMove = (e) => { mouse.tx = e.clientX / window.innerWidth; mouse.ty = e.clientY / window.innerHeight }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) schedule(); else if (raf) { cancelAnimationFrame(raf); raf = 0 } })
    io.observe(canvas)
    const onVis = () => (document.hidden ? (cancelAnimationFrame(raf), (raf = 0)) : schedule())
    document.addEventListener('visibilitychange', onVis)
    if (!reduce) window.addEventListener('pointermove', onMove, { passive: true })
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', onMove) }
  }, [])

  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  )
}
