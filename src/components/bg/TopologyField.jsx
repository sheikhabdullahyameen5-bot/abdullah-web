import { useEffect, useRef } from 'react'
import useInViewPause from './useInViewPause.js'

/**
 * Topology Field — contour lines of a smooth noise field (charcoal, a few gold).
 * Drawn ONCE to a canvas with marching squares — fully static, zero per-frame cost.
 */
function noise2(seed) {
  const p = Array.from({ length: 256 }, (_, i) => i)
  let s = seed
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]] }
  const perm = [...p, ...p]
  const g = (h, x, y) => ((h & 1 ? -x : x) + (h & 2 ? -y : y))
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10)
  return (x, y) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y)
    const u = f(x), v = f(y), a = perm[X] + Y, b = perm[X + 1] + Y
    const l = (t, A, B) => A + t * (B - A)
    return l(v, l(u, g(perm[a], x, y), g(perm[b], x - 1, y)), l(u, g(perm[a + 1], x, y - 1), g(perm[b + 1], x - 1, y - 1)))
  }
}

export default function TopologyField({ className = '', fade = false }) {
  const canvas = useRef(null)
  const [ref, paused] = useInViewPause()
  useEffect(() => {
    const c = canvas.current, ctx = c.getContext('2d')
    const n = noise2(7)
    let t = 0
    const draw = () => {
      const w = c.clientWidth, h = c.clientHeight
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cell = w < 768 ? 16 : 12, cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1
      const field = new Float32Array(cols * rows)
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * cell / 420, y = j * cell / 420
        field[j * cols + i] = n(x, y) * 0.7 + n(x * 2.1 + 9, y * 2.1 + 3) * 0.3
      }
      const levels = 14
      for (let k = 0; k < levels; k++) {
        const iso = -0.55 + (k / (levels - 1)) * 1.1
        const gold = k % 5 === 2
        ctx.strokeStyle = gold ? 'rgba(255,194,4,.28)' : 'rgba(255,255,255,.075)'
        ctx.lineWidth = gold ? 1 : 0.8
        ctx.beginPath()
        for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i], b = field[j * cols + i + 1], cc = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i]
          const idx = (a > iso) | ((b > iso) << 1) | ((cc > iso) << 2) | ((d > iso) << 3)
          if (idx === 0 || idx === 15) continue
          const x = i * cell, y = j * cell
          const lerp = (p, q) => (iso - p) / (q - p)
          const top = [x + cell * lerp(a, b), y], right = [x + cell, y + cell * lerp(b, cc)]
          const bottom = [x + cell * lerp(d, cc), y + cell], left = [x, y + cell * lerp(a, d)]
          const seg = { 1: [left, top], 2: [top, right], 3: [left, right], 4: [right, bottom], 5: [left, top, right, bottom], 6: [top, bottom], 7: [left, bottom], 8: [bottom, left], 9: [top, bottom], 10: [top, right, bottom, left], 11: [right, bottom], 12: [right, left], 13: [top, right], 14: [left, top] }[idx]
          for (let s = 0; s < seg.length; s += 2) { ctx.moveTo(seg[s][0], seg[s][1]); ctx.lineTo(seg[s + 1][0], seg[s + 1][1]) }
        }
        ctx.stroke()
      }
      // Bake the top/bottom fade into the pixels (was a CSS mask recomputed by the
      // GPU every frame): transparent 0% → opaque 18% … 82% → transparent 100%.
      if (fade) {
        const g = ctx.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.18, '#000'); g.addColorStop(0.82, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
        ctx.globalCompositeOperation = 'source-over'
      }
    }
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(draw, 120) })
    ro.observe(c); draw()
    return () => { ro.disconnect(); clearTimeout(t) }
  }, [fade])
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
