import useCanvasLoop from './useCanvasLoop.js'
import { pingPong, bakeEdgeFade } from './anim.js'

/**
 * Floating Paths — two mirrored fans of fine warm-gold curves sweeping across
 * the area, swaying slowly.
 *
 * Drawn on ONE canvas (previously two full-size SVG layers blended by the GPU
 * every frame). Same paths, same 1px-scaled strokes, same sway (fan A 28s:
 * −24px/18px/−1.2°, opacity .9→1; fan B mirrored 34s: −30px/−14px/1°, at 70%),
 * same ease-in-out, edge fade baked in.
 */
const fan = Array.from({ length: 16 }, (_, i) => ({
  path: `M-220 ${980 - i * 16} C 260 ${940 - i * 18}, 460 ${430 + i * 6}, 820 ${380 + i * 9} S 1420 ${40 + i * 14}, 1700 ${-40 + i * 12}`,
  w: 0.7 + i * 0.05, o: (0.1 + i * 0.028) * 0.75, white: i % 5 === 0, desktopOnly: i % 2 === 1,
}))

export default function FloatingPaths({ className = '', edge = 0.2 }) {
  const ref = useCanvasLoop(
    () => ({ paths: fan.map((p) => new Path2D(p.path)) }),
    (ctx, w, h, t, st, dpr) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      const sc = Math.max(w / 1440, h / 1080), ox = (w - 1440 * sc) / 2, oy = (h - 1080 * sc) / 2
      const narrow = w < 768
      for (const mirror of [false, true]) {
        const tx = mirror ? pingPong(t, 34, 0, -30) : pingPong(t, 28, 0, -24)
        const ty = mirror ? pingPong(t, 34, 0, -14) : pingPong(t, 28, 0, 18)
        const rot = ((mirror ? pingPong(t, 34, 0, 1) : pingPong(t, 28, 0, -1.2)) * Math.PI) / 180
        const alpha = mirror ? 0.7 : pingPong(t, 28, 0.9, 1)
        // transform-origin: centre;  M = T(o) · [scaleX(-1)] · translate · rotate · T(−o) · viewBoxSlice
        let m = new DOMMatrix().translate(w / 2, h / 2)
        if (mirror) m = m.scale(-1, 1)
        m = m.translate(tx, ty).rotate((rot * 180) / Math.PI).translate(-w / 2, -h / 2).translate(ox, oy).scale(sc, sc)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        for (let i = 0; i < fan.length; i++) {
          if (narrow && fan[i].desktopOnly) continue
          const p = new Path2D(); p.addPath(st.paths[i], m)
          ctx.strokeStyle = fan[i].white ? `rgba(255,255,255,${fan[i].o * alpha})` : `rgba(255,194,4,${fan[i].o * alpha})`
          ctx.lineWidth = fan[i].w
          ctx.stroke(p)
        }
      }
      if (edge) bakeEdgeFade(ctx, w, h, edge)
    }
  )
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <canvas ref={ref} className="bg-canvas absolute inset-0 h-full w-full" />
    </div>
  )
}
