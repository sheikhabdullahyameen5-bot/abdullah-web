import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { VERT, FRAG } from './liquidOrbShader.js'

/**
 * Liquid-glass orb for the hero. Self-contained and reusable.
 *
 * Placement: the orb is never positioned by fixed numbers. After the hero has laid
 * out, it measures every element marked `data-orb-avoid` (plus each word of the
 * heading) inside `containerRef` and picks the largest free circle on the right of
 * the layout, so it can never cover the heading, copy or CTAs at any screen size.
 * It may tuck partly behind an element marked `data-orb-behind` (the showreel).
 *
 * Rendering: one small WebGL canvas, sized to the orb only. Frames are drawn only
 * while something moves: pointer interaction, springs settling, or a short ambient
 * drift after load/interaction. Then the loop stops and the last frame stays on
 * screen. It also stops off-screen and in background tabs. Reduced motion: one still
 * frame, no pointer response. No WebGL: a static CSS fallback.
 */
const VIEW = 1.5          // canvas half-size, in orb radii
const AMBIENT_MS = 6000   // ambient drift after the last interaction before sleeping

function solvePlacement(container) {
  const host = container.getBoundingClientRect()
  const W = host.width, H = host.height
  const mobile = W < 640
  const desktop = W >= 1024
  const margin = mobile ? 14 : 26
  const rel = (r) => ({ l: r.left - host.left, t: r.top - host.top, r: r.right - host.left, b: r.bottom - host.top })
  const obstacles = [...container.querySelectorAll('[data-orb-avoid], h1 .rise-w')]
    .map((e) => rel(e.getBoundingClientRect())).filter((o) => o.r > o.l && o.b > o.t)
  const behindEl = container.querySelector('[data-orb-behind]')
  let behind = behindEl ? rel(behindEl.getBoundingClientRect()) : null
  if (behind) { // undo the showreel's scroll parallax so the result is scroll-independent
    const lift = Math.min(80, window.scrollY * 0.1)
    behind = { ...behind, t: behind.t + lift, b: behind.b + lift }
  }
  const topLimit = mobile ? 76 : 88
  const bottomLimit = H - (mobile ? 70 : 80) // keep clear of the marquee strip
  const maxR = Math.max(60, Math.min(desktop ? 200 : 150, W * (desktop ? 0.12 : 0.2)))
  const minR = mobile ? 34 : 48
  const x0 = desktop ? W * 0.5 : W * 0.35
  const ax = W * (desktop ? 0.82 : 0.8), ay = H * (desktop ? 0.52 : 0.3)
  let best = null
  for (let y = topLimit + minR; y < bottomLimit - minR; y += 10) {
    for (let x = x0; x < W - minR - 8; x += 10) {
      let r = Math.min(maxR, x - 8, W - 8 - x, y - topLimit, bottomLimit - y)
      if (behind && x > behind.l - r && x < behind.r + r) {
        if (y > behind.t - 0.3 * r) {
          // centre must stay above the showreel; at most ~a third of the orb behind it
          if (x > behind.l && x < behind.r) r = Math.min(r, (behind.t - y) / 0.3)
          else r = Math.min(r, Math.max(0, Math.max(behind.l - x, x - behind.r) - 4))
        }
      }
      if (r < minR) continue
      for (const o of obstacles) {
        const dx = Math.max(o.l - x, 0, x - o.r), dy = Math.max(o.t - y, 0, y - o.b)
        r = Math.min(r, Math.hypot(dx, dy) - margin)
        if (r < minR) break
      }
      if (r < minR) continue
      const score = r - Math.hypot(x - ax, y - ay) * 0.04
      if (!best || score > best.score) best = { x, y, r, score }
    }
  }
  return best
}

function makeProgram(gl) {
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const p = gl.createProgram()
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
  return p
}

// rotation matrix (column-major) from yaw (y axis) and pitch (x axis)
function rotation(yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
  return new Float32Array([cy, sy * sp, -sy * cp, 0, cp, sp, sy, -cy * sp, cy * cp])
}

export default function LiquidOrb({ containerRef, ready = true, className = '' }) {
  const canvasRef = useRef(null)
  const [place, setPlace] = useState(null)
  const [fallback, setFallback] = useState(false)
  const [shown, setShown] = useState(false)
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 800], [0, -60])
  const opacity = useTransform(scrollY, [0, 600], [1, 0.25])

  // --- placement: after the hero has settled, on resize and when fonts load
  useEffect(() => {
    if (!ready) return
    const container = containerRef.current
    if (!container) return
    let t = 0
    const run = () => {
      const p = solvePlacement(container)
      setPlace((old) => (!p ? null : old && Math.abs(old.x - p.x) < 2 && Math.abs(old.y - p.y) < 2 && Math.abs(old.r - p.r) < 2 ? old : { x: p.x, y: p.y, r: Math.round(p.r) }))
    }
    const later = (ms) => { clearTimeout(t); t = setTimeout(run, ms) }
    later(1400) // entrance animations finish (they translate the copy by 24px)
    document.fonts?.ready.then(() => later(1400))
    let lastW = window.innerWidth
    const onResize = () => { if (window.innerWidth !== lastW || !window.matchMedia('(pointer: coarse)').matches) { lastW = window.innerWidth; later(160) } }
    window.addEventListener('resize', onResize)
    return () => { clearTimeout(t); window.removeEventListener('resize', onResize) }
  }, [ready, containerRef])

  // fade/scale in one frame after first placement
  useEffect(() => {
    if (!place || shown) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
    return () => cancelAnimationFrame(id)
  }, [place, shown])

  // --- renderer
  useEffect(() => {
    const canvas = canvasRef.current
    if (!place || !canvas || fallback) return
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' })
    if (!gl) { setFallback(true); return }
    let prog
    try { prog = makeProgram(gl) } catch { setFallback(true); return }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = Object.fromEntries(['uRes', 'uTime', 'uRot', 'uPtr', 'uPull', 'uView'].map((n) => [n, gl.getUniformLocation(prog, n)]))

    const size = place.r * VIEW * 2
    const coarse = window.matchMedia('(pointer: coarse)').matches
    // the glass is smooth, so cap the backing store (~560px square) rather than paying for full DPR
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 2 : 1.5, 560 / size)
    canvas.width = Math.round(size * dpr); canvas.height = Math.round(size * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(U.uRes, canvas.width, canvas.height)
    gl.uniform1f(U.uView, VIEW)

    // state: springs for yaw/pitch/pull, pointer target, ambient clock
    const s = { yaw: -0.35, pitch: 0.12, vy: 0, vp: 0, pull: 0, vpull: 0, tyaw: -0.35, tpitch: 0.12, tpull: 0, px: 0.4, py: 0.3, tpx: 0.4, tpy: 0.3 }
    let time = 8.0, speed = 1, last = 0, raf = 0, visible = true, lastInput = performance.now(), lastFrame = 0, lastScroll = 0

    const draw = () => {
      gl.uniform1f(U.uTime, time)
      gl.uniformMatrix3fv(U.uRot, false, rotation(s.yaw + time * 0.06, s.pitch))
      gl.uniform3f(U.uPtr, s.px, s.py, 0.12)
      gl.uniform1f(U.uPull, s.pull)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const spring = (k, target, vk, dt, stiff = 38, damp = 10.5) => {
      const a = (target - s[k]) * stiff - s[vk] * damp
      s[vk] += a * dt; s[k] += s[vk] * dt
      return Math.abs(target - s[k]) + Math.abs(s[vk])
    }
    const tick = (now) => {
      raf = 0
      if (!visible) return
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now
      const idleFor = now - lastInput
      // ambient drift eases out, then the loop sleeps on the last frame
      speed = idleFor < AMBIENT_MS ? 1 : Math.max(0, 1 - (idleFor - AMBIENT_MS) / 1800)
      // without recent pointer input there is no need for every display frame
      const interacting = idleFor < 400
      // ambient-only frames wait while the page is scrolling: scrolling gets the frame budget
      if (!interacting && (now - lastFrame < 33 || now - lastScroll < 180)) { raf = requestAnimationFrame(tick); return }
      lastFrame = now
      time += dt * 0.55 * speed
      const sx = spring('px', s.tpx, 'vpx', dt, 30, 11) + spring('py', s.tpy, 'vpy', dt, 30, 11)
      const motion = spring('yaw', s.tyaw, 'vy', dt) + spring('pitch', s.tpitch, 'vp', dt) + spring('pull', s.tpull, 'vpull', dt, 26, 9) + sx
      draw()
      if (speed > 0 || motion > 0.0005) raf = requestAnimationFrame(tick)
    }
    s.vpx = 0; s.vpy = 0
    const wake = () => { lastInput = performance.now(); if (!raf && visible) { last = 0; raf = requestAnimationFrame(tick) } }

    if (reduce) { draw(); return () => { gl.getExtension('WEBGL_lose_context')?.loseContext() } }

    const onMove = (e) => {
      const b = canvas.getBoundingClientRect()
      if (!b.width) return
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2, r = place.r
      const dx = (e.clientX - cx) / r, dy = (e.clientY - cy) / r
      const far = Math.hypot(dx, dy)
      s.tyaw = -0.35 + Math.max(-1, Math.min(1, dx / 6)) * 0.75
      s.tpitch = 0.12 + Math.max(-1, Math.min(1, dy / 6)) * 0.5
      s.tpx = Math.max(-2, Math.min(2, dx)); s.tpy = Math.max(-2, Math.min(2, -dy))
      s.tpull = far < 2.4 ? Math.pow(1 - far / 2.4, 1.5) * 0.85 : 0
      wake()
    }
    const onLeave = () => { s.tpull = 0; s.tyaw = -0.35; s.tpitch = 0.12; s.tpx = 0.4; s.tpy = 0.3; wake() }
    const onScroll = () => { lastScroll = performance.now() }
    window.addEventListener('scroll', onScroll, { passive: true })
    const host = containerRef.current
    host?.addEventListener('pointermove', onMove, { passive: true })
    host?.addEventListener('pointerleave', onLeave)
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting && !document.hidden; if (visible) wake() })
    io.observe(canvas)
    const onVis = () => { visible = !document.hidden; if (visible) wake() }
    document.addEventListener('visibilitychange', onVis)
    const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; visible = false }
    canvas.addEventListener('webglcontextlost', onLost)
    draw(); wake()

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('scroll', onScroll)
      host?.removeEventListener('pointermove', onMove); host?.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis); canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteBuffer(buf); gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [place, fallback, reduce, containerRef])

  if (!place) return null
  const size = place.r * VIEW * 2
  const box = { left: place.x - size / 2, top: place.y - size / 2, width: size, height: size }
  return (
    <motion.div aria-hidden="true" data-hero-3d style={{ ...box, y, opacity }}
      className={`pointer-events-none absolute z-[5] ${className}`}>
      <div className={`h-full w-full transition-[opacity,transform] duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] ${shown ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}>
        {fallback ? (
          <div className="absolute rounded-full" style={{ inset: `${(1 - 1 / VIEW) * 50}%`, background: 'radial-gradient(farthest-side at 36% 30%, #f2f2f2 0, #5a5a5a 9%, #161616 32%, #070707 72%, #1d1700 100%)', boxShadow: 'inset -12px -16px 40px rgba(255,194,4,.28), inset 6px 8px 22px rgba(255,255,255,.07), 0 0 60px -12px rgba(255,194,4,.45)' }} />
        ) : (
          // a fresh canvas per placement: the previous one's context is released on cleanup
          <canvas key={`${place.x},${place.y},${place.r}`} ref={canvasRef} className="h-full w-full" />
        )}
      </div>
    </motion.div>
  )
}
