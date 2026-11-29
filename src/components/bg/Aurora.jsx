import useCanvasLoop from './useCanvasLoop.js'
import { pingPong, bakeEdgeFade } from './anim.js'

/**
 * Aurora — soft bands of golden light drifting slowly.
 *
 * Rendered on ONE canvas at quarter resolution and upscaled: the bands are
 * pure soft gradients, so they look the same while the GPU handles ~6% of
 * the pixels (previously four large gradient layers + a vignette layer +
 * edge-fade layers, all blended every frame). Positions, colours, keyframes
 * (aurora-a 26s / -b 32s / -c 38s, ease-in-out) and overlays are unchanged.
 */
const stops = (rgb, a) => [[0, a], [0.4, a * 0.45], [0.7, a * 0.12], [1, 0]].map(([o, al]) => [o, `rgba(${rgb},${al})`])
// x, y, w, h as fractions of the container; anim keyframes at 50%
const BANDS = [
  { x: -0.25, y: -0.05, w: 1.10, h: 0.45, rgb: '255,194,4', a: 0.30, dur: 26, k: { tx: 0.12, ty: 0.06, r0: -6, r1: 4, s: 1.08 } },
  { x: 0.35, y: 0.22, w: 0.95, h: 0.35, rgb: '255,213,74', a: 0.18, dur: 32, k: { tx: -0.14, ty: -0.04, r0: 8, r1: -3, s: 1.1 } },
  { x: 0.40, y: 0.30, w: 0.60, h: 0.12, rgb: '255,255,255', a: 0.06, dur: 32, k: { tx: -0.14, ty: -0.04, r0: 8, r1: -3, s: 1.1 } },
  { x: 0.05, y: 0.65, w: 0.75, h: 0.50, rgb: '201,151,0', a: 0.22, dur: 38, k: { tx: 0.18, ty: -0.10, r0: 0, r1: 0, s: 1.15 } },
]

export default function Aurora({ className = '', intensity = 1, edge = 0.24 }) {
  const ref = useCanvasLoop(
    () => ({ grads: BANDS.map((b) => stops(b.rgb, b.a)) }),
    (ctx, w, h, t, st, dpr) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      BANDS.forEach((b, i) => {
        const bw = b.w * w, bh = b.h * h
        const tx = pingPong(t, b.dur, 0, b.k.tx) * bw, ty = pingPong(t, b.dur, 0, b.k.ty) * bh // % of own size
        const r = (pingPong(t, b.dur, b.k.r0, b.k.r1) * Math.PI) / 180, s = pingPong(t, b.dur, 1, b.k.s)
        ctx.save()
        ctx.translate(b.x * w + bw / 2 + tx, b.y * h + bh / 2 + ty); ctx.rotate(r); ctx.scale(s * bw / 2, s * bh / 2)
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
        for (const [o, c] of st.grads[i]) g.addColorStop(o, c)
        ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2)
        ctx.restore()
      })
      // vignette: radial-gradient(130% 90% at 50% 110%, transparent 45%, rgba(0,0,0,.85) 92%)
      ctx.save(); ctx.translate(w / 2, h * 1.1); ctx.scale(w * 1.3, h * 0.9)
      const v = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      v.addColorStop(0.45, 'rgba(0,0,0,0)'); v.addColorStop(0.92, 'rgba(0,0,0,.85)'); v.addColorStop(1, 'rgba(0,0,0,.85)')
      ctx.fillStyle = v; ctx.fillRect(-2, -2, 4, 4); ctx.restore()
      if (edge) bakeEdgeFade(ctx, w, h, edge)
    },
    { scale: 0.25 }
  )
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={{ opacity: intensity }}>
      <canvas ref={ref} className="bg-canvas absolute inset-0 h-full w-full" />
    </div>
  )
}
