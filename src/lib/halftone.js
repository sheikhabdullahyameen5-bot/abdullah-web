import { useCallback, useEffect, useRef } from 'react'
import { useFinePointer, useReducedMotion } from './hooks.js'

/**
 * Halftone heading hover — a port of the interaction in
 * "Halftone Wordmark Footer" by Kedhareswer (21st.dev), applied to existing
 * headings. Reference source: github.com/Kedhareswer/21stdev-my-components
 * (components/halftone-wordmark-footer).
 *
 * Taken unchanged from the reference: dots sampled on a grid from the letter
 * shapes (3×3 coverage samples per cell, cells under 6% skipped, area-true
 * radius √coverage·gap·0.56); pointer push within `radius` with spring
 * (push (1−d/r)·2.6, stiffness 0.05, damping 0.84); warmth 0→1 over 28px of
 * displacement; click shock ring (0.9px/ms, 26px band, 900ms); sleep once
 * every dot is home; sleep off-screen.
 *
 * Adaptations for this site (documented in PROGRESS.md):
 *  - The heading keeps its normal look until hovered; on hover the real text
 *    crossfades into the dot field, and after the pointer leaves and the dots
 *    settle home it crossfades back.
 *  - Dot colours come from the heading itself (white / gold). Brand glow:
 *    white dots warm to gold #FFC204, gold dots warm to white, and warmed
 *    dots carry a soft glow of that colour.
 *  - dotGap / radius scale with font size (both are props in the reference).
 *  - No print-grain layer (it belongs to the reference's footer background).
 */

// ---- pure helpers, identical to the reference ----
export function hwfRadius(coverage, gap) { const c = coverage < 0 ? 0 : coverage > 1 ? 1 : coverage; return Math.sqrt(c) * gap * 0.56 }
export function hwfStep(x, y, vx, vy, hx, hy, px, py, r) {
  const dx = x - px, dy = y - py, d2 = dx * dx + dy * dy
  if (r > 0 && d2 < r * r) { const d = Math.sqrt(d2) + 0.001; const f = (1 - d / r) * 2.6; vx += (dx / d) * f; vy += (dy / d) * f }
  vx = (vx + (hx - x) * 0.05) * 0.84
  vy = (vy + (hy - y) * 0.05) * 0.84
  return [x + vx, y + vy, vx, vy]
}
export function hwfWarmth(x, y, hx, hy, span) { const d = Math.hypot(x - hx, y - hy); return span > 0 ? Math.min(1, d / span) : 0 }

const GOLD = [255, 194, 4]
const WHITE = [255, 255, 255]
const PAD = 72 // room around the heading so pushed dots are not clipped
const FADE_MS = 220

function opacityChain(node, stop) {
  let o = 1
  for (let n = node; n && n !== stop; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity)
  return o
}

function createHalftone(el, glyphSelector) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'ht-canvas'
  el.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  let w = 0, h = 0, dpr = 1, gap = 4, radius = 80
  let px = -1e5, py = -1e5, raf = 0, visible = true, awake = false, inside = false, shown = false
  let ring = { x: 0, y: 0, t: -1 }
  let dots = new Float32Array(0) // x, y, vx, vy, hx, hy, r, inkR, inkG, inkB, warmIdx
  let count = 0

  const layout = () => {
    const box = el.getBoundingClientRect()
    w = Math.max(1, Math.round(box.width + PAD * 2)); h = Math.max(1, Math.round(box.height + PAD * 2))
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.style.left = canvas.style.top = `${-PAD}px`
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)

    // Draw the heading's own glyphs, at their exact on-screen positions, on a 1x mask.
    const mask = document.createElement('canvas'); mask.width = w; mask.height = h
    const m = mask.getContext('2d', { willReadFrequently: true })
    m.textBaseline = 'alphabetic'
    let fontPx = 0
    for (const g of el.querySelectorAll(glyphSelector)) {
      const text = g.textContent; if (!text.trim()) continue
      const r = g.getBoundingClientRect(), cs = getComputedStyle(g)
      m.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      m.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
      const t = m.measureText(text)
      const A = t.fontBoundingBoxAscent, D = t.fontBoundingBoxDescent
      const baseline = r.top - box.top + PAD + (r.height - (A + D)) / 2 + A
      // premultiply by the element's opacity: on the black page, darker = dimmer
      const a = opacityChain(g, el)
      const [cr, cg, cb] = cs.color.match(/\d+(\.\d+)?/g).map(Number)
      m.fillStyle = `rgb(${Math.round(cr * a)},${Math.round(cg * a)},${Math.round(cb * a)})`
      m.fillText(text, r.left - box.left + PAD, baseline)
      fontPx = Math.max(fontPx, parseFloat(cs.fontSize))
    }
    gap = Math.max(3, Math.min(6, Math.round(fontPx * 0.05)))
    radius = Math.max(48, Math.min(80, fontPx * 0.9))
    const img = m.getImageData(0, 0, w, h).data
    const cols = Math.ceil(w / gap), rows = Math.ceil(h / gap), tmp = []
    for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
      let sum = 0, sr = 0, sg = 0, sb = 0
      for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++) {
        const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3))
        const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3))
        const i = (y * w + x) * 4, al = img[i + 3]
        sum += al; sr += img[i] * al; sg += img[i + 1] * al; sb += img[i + 2] * al
      }
      const cov = sum / (9 * 255)
      if (cov < 0.06) continue
      const ir = sr / sum, ig = sg / sum, ib = sb / sum
      const gold = ir > 150 && ig > 100 && ib < ig * 0.5 // gold accent words warm toward white
      const hx = gx * gap + gap / 2, hy = gy * gap + gap / 2
      tmp.push(hx, hy, 0, 0, hx, hy, hwfRadius(cov, gap), ir, ig, ib, gold ? 1 : 0)
    }
    dots = new Float32Array(tmp); count = tmp.length / 11
  }

  const draw = (now) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const ringAge = ring.t < 0 ? 1e9 : now - ring.t, ringR = ringAge * 0.9
    let moving = false
    const glow = []
    for (let i = 0; i < count; i++) {
      const j = i * 11
      let x = dots[j], y = dots[j + 1], vx = dots[j + 2], vy = dots[j + 3]
      const hx = dots[j + 4], hy = dots[j + 5]
      if (ringAge < 900) {
        const dx = hx - ring.x, dy = hy - ring.y, d = Math.sqrt(dx * dx + dy * dy) + 0.001
        const band = 1 - Math.min(1, Math.abs(d - ringR) / 26)
        if (band > 0) { const f = band * 3.2 * (1 - ringAge / 900); vx += (dx / d) * f; vy += (dy / d) * f }
      }
      const s = hwfStep(x, y, vx, vy, hx, hy, px, py, radius)
      x = s[0]; y = s[1]; vx = s[2]; vy = s[3]
      if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) moving = true
      else { x = hx; y = hy; vx = 0; vy = 0 }
      dots[j] = x; dots[j + 1] = y; dots[j + 2] = vx; dots[j + 3] = vy
      const k = hwfWarmth(x, y, hx, hy, 28)
      const warm = dots[j + 10] ? WHITE : GOLD
      const ir = dots[j + 7], ig = dots[j + 8], ib = dots[j + 9]
      ctx.fillStyle = k > 0.02
        ? `rgb(${Math.round(ir + (warm[0] - ir) * k)},${Math.round(ig + (warm[1] - ig) * k)},${Math.round(ib + (warm[2] - ib) * k)})`
        : `rgb(${ir | 0},${ig | 0},${ib | 0})`
      ctx.beginPath(); ctx.arc(x, y, dots[j + 6], 0, 6.2832); ctx.fill()
      if (k > 0.02) glow.push(x, y, dots[j + 6], k, dots[j + 10])
    }
    // Brand glow on warmed dots only (gold for white type, soft white for gold type).
    if (glow.length) {
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < glow.length; i += 5) {
        const k = glow[i + 3]
        ctx.fillStyle = glow[i + 4] ? `rgba(255,255,255,${(0.18 * k).toFixed(3)})` : `rgba(255,194,4,${(0.26 * k).toFixed(3)})`
        ctx.beginPath(); ctx.arc(glow[i], glow[i + 1], glow[i + 2] * 2.6, 0, 6.2832); ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
    }
    awake = moving || ringAge < 900 || px > -1e4
  }

  const show = (on) => {
    shown = on
    el.classList.toggle('ht-on', on)
  }
  let hideTimer = 0
  const loop = (now) => {
    raf = 0
    if (!visible) { if (!inside) settle(); return }
    draw(now)
    if (awake) raf = requestAnimationFrame(loop)
    else if (!inside && shown) { show(false); hideTimer = setTimeout(() => { if (!shown) ctx.clearRect(0, 0, w, h) }, FADE_MS + 40) }
  }
  const wake = () => { awake = true; if (!raf && visible) raf = requestAnimationFrame(loop) }
  const toLocal = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  // A rise heading is ready once every character has landed (RiseText adds .is-done).
  const ready = () => !el.classList.contains('rise') || el.classList.contains('is-done')
  // If scrolling carries the heading out from under a resting cursor, end the hover
  // right away instead of waiting for the browser's delayed pointerleave.
  let cx = -1e5, cy = -1e5
  const onScroll = () => {
    const b = el.getBoundingClientRect()
    if (cx < b.left || cx > b.right || cy < b.top || cy > b.bottom) { ctrl.leave(); settle() }
  }
  // Snap back to the solid heading at once (the next hover re-samples the glyphs).
  const settle = () => {
    cancelAnimationFrame(raf); raf = 0; awake = false
    if (shown) { show(false); clearTimeout(hideTimer); hideTimer = setTimeout(() => { if (!shown) ctx.clearRect(0, 0, w, h) }, FADE_MS + 40) }
  }
  const io = new IntersectionObserver(([e]) => { visible = e ? e.isIntersecting : true; if (visible && awake) wake() })
  io.observe(el)

  const ctrl = {
    enter(e) {
      inside = true; clearTimeout(hideTimer)
      ctrl.move(e)
    },
    move(e) {
      cx = e.clientX; cy = e.clientY
      if (!shown) {
        // Arm only on a real hover of a fully revealed heading: a snapshot taken while
        // the rise reveal is still running samples half-faded glyphs (grey/missing
        // dots), and a heading scrolled under a resting cursor (pinned Process
        // section) is not a hover - Chrome's post-scroll pointer events carry no movement.
        if (!inside || !ready() || (e.movementX === 0 && e.movementY === 0)) return
        layout(); draw(performance.now()); show(true)
        addEventListener('scroll', onScroll, { passive: true })
      }
      const p = toLocal(e); px = p[0]; py = p[1]; wake()
    },
    leave() { inside = false; px = -1e5; py = -1e5; removeEventListener('scroll', onScroll); wake() },
    down(e) {
      if (e.target.closest?.('a,button')) return
      const p = toLocal(e); ring = { x: p[0], y: p[1], t: performance.now() }; wake()
    },
    relayout() { if (shown) { layout(); wake() } },
    destroy() { cancelAnimationFrame(raf); clearTimeout(hideTimer); io.disconnect(); removeEventListener('scroll', onScroll); canvas.remove(); el.classList.remove('ht-on') },
  }
  return ctrl
}

/** Attach the halftone hover to a heading. Desktop fine pointers only, never with reduced motion. */
export function useHalftone(enabled = true, glyphSelector = '.rise-c') {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const active = enabled && fine && !reduce
  const ctrl = useRef(null)
  const get = (el) => (ctrl.current ||= createHalftone(el, glyphSelector))
  const onPointerEnter = useCallback((e) => get(e.currentTarget).enter(e), []) // eslint-disable-line react-hooks/exhaustive-deps
  const onPointerMove = useCallback((e) => ctrl.current?.move(e), [])
  const onPointerLeave = useCallback(() => ctrl.current?.leave(), [])
  const onPointerDown = useCallback((e) => ctrl.current?.down(e), [])
  useEffect(() => {
    if (!active) return
    const onResize = () => ctrl.current?.relayout()
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); ctrl.current?.destroy(); ctrl.current = null }
  }, [active])
  if (!active) return { active: false, props: {} }
  return { active: true, props: { onPointerEnter, onPointerMove, onPointerLeave, onPointerDown } }
}
