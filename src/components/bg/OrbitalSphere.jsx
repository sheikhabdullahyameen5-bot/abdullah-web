import useCanvasLoop from './useCanvasLoop.js'

/**
 * Orbital Sphere — a slowly rotating dotted globe with two tilted orbit rings
 * and travelling beads. Depth-shaded (front dots gold, back dots faint).
 */
export default function OrbitalSphere({ className = '', scale = 0.3 }) {
  const ref = useCanvasLoop(
    (ctx, w, h, mobile) => {
      const n = mobile ? 260 : 520
      const golden = Math.PI * (3 - Math.sqrt(5))
      const pts = Array.from({ length: n }, (_, i) => {
        const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i
        return [Math.cos(th) * r, y, Math.sin(th) * r]
      })
      return { pts }
    },
    (ctx, w, h, t, { pts }) => {
      ctx.clearRect(0, 0, w, h)
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * scale
      const ay = t * 0.00012, ax = -0.38
      const cY = Math.cos(ay), sY = Math.sin(ay), cX = Math.cos(ax), sX = Math.sin(ax)
      // soft core glow
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6)
      g.addColorStop(0, 'rgba(255,194,4,.10)'); g.addColorStop(0.5, 'rgba(255,194,4,.03)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g; ctx.fillRect(cx - R * 1.6, cy - R * 1.6, R * 3.2, R * 3.2)
      for (const [x0, y0, z0] of pts) {
        const x1 = x0 * cY + z0 * sY, z1 = -x0 * sY + z0 * cY
        const y2 = y0 * cX - z1 * sX, z2 = y0 * sX + z1 * cX
        const depth = (z2 + 1) / 2 // 0 back → 1 front
        ctx.globalAlpha = 0.12 + depth * 0.85
        ctx.fillStyle = depth > 0.55 ? '#FFC204' : '#FFFFFF'
        const s = 0.9 + depth * 1.8
        ctx.fillRect(cx + x1 * R - s / 2, cy + y2 * R - s / 2, s, s)
      }
      // orbit rings with beads
      const rings = [{ rx: 1.55, ry: 0.38, rot: -0.35, sp: 0.00035, a: 0.35 }, { rx: 1.3, ry: 0.22, rot: 0.5, sp: -0.00025, a: 0.22 }]
      ctx.lineWidth = 1
      for (const r of rings) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(r.rot)
        ctx.globalAlpha = r.a; ctx.strokeStyle = '#FFC204'
        ctx.beginPath(); ctx.ellipse(0, 0, R * r.rx, R * r.ry, 0, 0, Math.PI * 2); ctx.stroke()
        const a = t * r.sp
        const bx = Math.cos(a) * R * r.rx, by = Math.sin(a) * R * r.ry
        ctx.globalAlpha = 0.95; ctx.fillStyle = '#FFE28A'
        ctx.beginPath(); ctx.arc(bx, by, 2.4, 0, Math.PI * 2); ctx.fill()
        ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill()
        ctx.restore()
      }
      ctx.globalAlpha = 1
    }
  )
  return <canvas ref={ref} aria-hidden="true" className={`bg-canvas pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
