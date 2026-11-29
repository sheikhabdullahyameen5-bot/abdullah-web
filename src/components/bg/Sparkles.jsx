import useCanvasLoop from './useCanvasLoop.js'

/**
 * Sparkles — sparse golden and white motes that twinkle and drift upward.
 * Density scales with area and is capped (lower on phones).
 */
export default function Sparkles({ className = '', density = 1, maxCount = 110 }) {
  const ref = useCanvasLoop(
    (ctx, w, h, mobile) => {
      const n = Math.min(Math.round((w * h) / (mobile ? 14000 : 9000) * density), mobile ? Math.round(maxCount / 2) : maxCount)
      return Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 0.4 + Math.random() * 1.2,
        vy: 0.04 + Math.random() * 0.12, phase: Math.random() * Math.PI * 2, tw: 0.6 + Math.random() * 1.6,
        gold: Math.random() < 0.7,
      }))
    },
    (ctx, w, h, t, parts) => {
      ctx.clearRect(0, 0, w, h)
      const s = t / 1000
      for (const p of parts) {
        if (t) { p.y -= p.vy; if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w } }
        const a = 0.15 + 0.85 * Math.pow(Math.sin(s * p.tw + p.phase) * 0.5 + 0.5, 3)
        ctx.globalAlpha = a * (p.gold ? 0.85 : 0.6)
        ctx.fillStyle = p.gold ? '#FFC204' : '#FFFFFF'
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalAlpha = 1
    }
  )
  return <canvas ref={ref} aria-hidden="true" className={`bg-canvas pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
