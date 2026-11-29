import useCanvasLoop from './useCanvasLoop.js'

/**
 * Portal Field — fine gold rings emerging from a dark centre and dissolving
 * outward, seen in perspective.
 *
 * Drawn on ONE canvas (previously seven 1100px DOM layers + two full-size
 * overlays, all blended by the GPU every frame). The geometry reproduces the
 * CSS version exactly: ring plane rotateX(64deg) under perspective(900px),
 * scale .12 → 1.5 over 14s (linear), opacity 0 → .55 (at 15%) → 0, rings
 * 2s apart; then the soft centre glow and the vignette, baked in.
 */
const TILT = (64 * Math.PI) / 180, P = 900, COS = Math.cos(TILT), SIN = Math.sin(TILT)
const SEG = 96

export default function PortalField({ className = '' }) {
  const ref = useCanvasLoop(
    () => ({}),
    (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h)
      const cx = w / 2, cy = h / 2
      const base = Math.min(0.9 * window.innerWidth, 1100) / 2
      for (let i = 0; i < 7; i++) {
        const ph = ((t / 1000 + i * 2) % 14) / 14
        const s = 0.12 + (1.5 - 0.12) * ph
        const op = ph < 0.15 ? (ph / 0.15) * 0.55 : 0.55 * (1 - (ph - 0.15) / 0.85)
        if (op <= 0.002) continue
        const R = base * s
        ctx.beginPath()
        for (let k = 0; k <= SEG; k++) {
          const a = (k / SEG) * Math.PI * 2, X = Math.cos(a) * R, Y = Math.sin(a) * R
          const z = Y * SIN, f = P / Math.max(1, P - z)
          const x = cx + X * f, y = cy + Y * COS * f
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        }
        ctx.strokeStyle = i % 3 === 0 ? `rgba(255,255,255,${(0.35 * op).toFixed(3)})` : `rgba(255,194,4,${(0.55 * op).toFixed(3)})`
        ctx.lineWidth = s
        ctx.stroke()
      }
      // centre glow: radial-gradient(closest-side, rgba(255,194,4,.10), transparent), 60%×40% box at 50% 55%
      ctx.save(); ctx.translate(cx, h * 0.55); ctx.scale(w * 0.3, h * 0.2)
      let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, 'rgba(255,194,4,.10)'); g.addColorStop(1, 'rgba(255,194,4,0)')
      ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore()
      // vignette: radial-gradient(60% 55% at 50% 50%, transparent 35%, #000 100%)
      ctx.save(); ctx.translate(cx, cy); ctx.scale(w * 0.6, h * 0.55)
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0.35, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000')
      ctx.fillStyle = g; ctx.fillRect(-1 / 0.6, -1 / 0.55, 2 / 0.6, 2 / 0.55); ctx.restore()
    }
  )
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <canvas ref={ref} className="bg-canvas absolute inset-0 h-full w-full" />
    </div>
  )
}
