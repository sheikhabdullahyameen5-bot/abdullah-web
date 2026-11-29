import useCanvasLoop from './useCanvasLoop.js'

/**
 * Data Rain — extremely sparse columns of falling timecode digits.
 * Gold head, dark-grey tail. Throttled to ~24 fps; shares the paused-when-hidden loop.
 */
const GLYPHS = '0123456789:'
export default function DataRain({ className = '' }) {
  const ref = useCanvasLoop(
    (ctx, w, h, mobile) => {
      const gap = mobile ? 34 : 26
      const cols = Math.floor(w / gap)
      const drops = []
      for (let i = 0; i < cols; i++) if (Math.random() < (mobile ? 0.18 : 0.22)) drops.push({ x: i * gap + gap / 2, y: Math.random() * h, v: 0.6 + Math.random() * 0.9, len: 5 + Math.floor(Math.random() * 6), seed: Math.random() * 1000 })
      ctx.font = '11px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'
      return { drops, last: 0 }
    },
    (ctx, w, h, t, st) => {
      if (t && t - st.last < 40) return
      const dt = st.last ? Math.min(3, (t - st.last) / 16.7) : 1
      st.last = t
      ctx.clearRect(0, 0, w, h)
      for (const d of st.drops) {
        if (t) { d.y += d.v * dt; if (d.y - d.len * 14 > h) { d.y = -10; d.seed = Math.random() * 1000 } }
        for (let k = 0; k < d.len; k++) {
          const y = d.y - k * 14
          if (y < -12 || y > h + 12) continue
          const ch = GLYPHS[Math.floor(d.seed + k * 7 + t / 900) % GLYPHS.length]
          ctx.fillStyle = k === 0 ? 'rgba(255,194,4,.55)' : `rgba(150,150,150,${0.32 * (1 - k / d.len)})`
          ctx.fillText(ch, d.x, y)
        }
      }
    }
  )
  return <canvas ref={ref} aria-hidden="true" className={`bg-canvas pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
