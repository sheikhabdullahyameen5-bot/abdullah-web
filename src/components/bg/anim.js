/** Helpers to reproduce CSS keyframe animations on a canvas, frame-exact. */

// cubic-bezier(.42,0,.58,1) — CSS `ease-in-out`
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const sx = (t) => ((ax * t + bx) * t + cx) * t, sy = (t) => ((ay * t + by) * t + cy) * t
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx
  return (x) => {
    let t = x
    for (let i = 0; i < 6; i++) { const e = sx(t) - x, d = dx(t); if (Math.abs(e) < 1e-5 || !d) break; t -= e / d }
    return sy(Math.min(1, Math.max(0, t)))
  }
}
export const easeInOut = bezier(0.42, 0, 0.58, 1)

/** Value of a 0% / 50% / 100% (= 0%) keyframe pair with ease-in-out per segment. */
export function pingPong(tMs, durS, from, to, delayS = 0) {
  const u = ((((tMs / 1000 - delayS) / durS) % 1) + 1) % 1
  const k = u < 0.5 ? easeInOut(u / 0.5) : 1 - easeInOut((u - 0.5) / 0.5)
  return from + (to - from) * k
}

/** Same, but for `alternate` animations (0% → 100% then back). */
export function alternate(tMs, durS, from, to) {
  const u = ((tMs / 1000 / durS) % 2 + 2) % 2
  const k = u < 1 ? easeInOut(u) : easeInOut(2 - u)
  return from + (to - from) * k
}

/** Bake a CSS `.edge-fade` (black gradients over top/bottom bands) into canvas alpha. */
export function bakeEdgeFade(ctx, w, h, edge = 0.24, top = true, bottom = true) {
  ctx.globalCompositeOperation = 'destination-in'
  const g = ctx.createLinearGradient(0, 0, 0, h)
  // top band: #000 → rgba(0,0,0,.6) at 45% → transparent  ⇒ visibility 0 → .4 → 1
  if (top) { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(edge * 0.45, 'rgba(0,0,0,.4)'); g.addColorStop(edge, '#000') } else g.addColorStop(0, '#000')
  // bottom band: transparent → rgba(0,0,0,.6) at 55% → #000  ⇒ visibility 1 → .4 → 0
  if (bottom) { g.addColorStop(1 - edge, '#000'); g.addColorStop(1 - edge + edge * 0.55, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)') } else g.addColorStop(1, '#000')
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
}
