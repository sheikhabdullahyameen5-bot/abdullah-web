import useCanvasLoop from './useCanvasLoop.js'

/**
 * Fetched Accretion — a tilted disk of golden particles orbiting a dark core,
 * faster near the centre. Back half is drawn behind the core, front half over
 * it, for real depth. Additive blending keeps it luminous without blur.
 */
export default function Accretion({ className = '', size = 0.42 }) {
  const ref = useCanvasLoop(
    (ctx, w, h, mobile) => {
      const n = mobile ? 380 : 900
      return Array.from({ length: n }, () => {
        const u = Math.random()
        return { r: 0.22 + Math.pow(u, 1.8) * 0.78, a: Math.random() * Math.PI * 2, j: (Math.random() - 0.5) * 0.04, s: 0.9 + Math.random() * 1.5 }
      })
    },
    (ctx, w, h, t, parts) => {
      ctx.clearRect(0, 0, w, h)
      const cx = w / 2, cy = h / 2, R = Math.min(w * 0.48, h * 1.1) * size * 2.1
      const tilt = 0.26, rot = -0.12, cr = Math.cos(rot), sr = Math.sin(rot)
      const core = R * 0.16
      const time = t / 1000
      const layer = (front) => {
        ctx.globalCompositeOperation = 'lighter'
        for (const p of parts) {
          const ang = p.a + time * (0.22 / Math.pow(p.r, 1.5))
          const sinA = Math.sin(ang)
          if ((sinA > 0) !== front) continue
          const ex = Math.cos(ang) * p.r * R, ey = sinA * p.r * R * tilt + p.j * R
          const x = cx + ex * cr - ey * sr, y = cy + ex * sr + ey * cr
          const heat = 1 - p.r // inner = hotter/paler
          ctx.globalAlpha = 0.3 + heat * 0.6
          ctx.fillStyle = heat > 0.6 ? '#FFF1C4' : heat > 0.3 ? '#FFC204' : '#B07F00'
          ctx.fillRect(x, y, p.s, p.s)
        }
        ctx.globalCompositeOperation = 'source-over'
      }
      // halo
      const halo = ctx.createRadialGradient(cx, cy, core * 0.8, cx, cy, R * 0.9)
      halo.addColorStop(0, 'rgba(255,194,4,.16)'); halo.addColorStop(0.35, 'rgba(255,194,4,.05)'); halo.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h)
      layer(false)
      // event horizon + photon ring
      ctx.globalAlpha = 1; ctx.fillStyle = '#000'
      ctx.beginPath(); ctx.arc(cx, cy, core, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = 'rgba(255,214,90,.55)'; ctx.lineWidth = 1.2
      ctx.beginPath(); ctx.arc(cx, cy, core * 1.06, 0, Math.PI * 2); ctx.stroke()
      layer(true)
      ctx.globalAlpha = 1
    }
  )
  return <canvas ref={ref} aria-hidden="true" className={`bg-canvas pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
