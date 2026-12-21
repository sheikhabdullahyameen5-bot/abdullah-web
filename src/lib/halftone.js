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
const MIX_MS = 280 // text <-> dots morph; eased out, so it starts responding on the first frame
const easeOut = (t) => 1 - (1 - t) ** 3

// Opacity a glyph has inside the heading, read live so scroll-driven fades (About
// statement words) carry into the dots. The hover's own text fade ([data-ht-text]) is
// skipped: it hides the text, it is not the text's colour.
function opacityChain(node, stop) {
  let o = 1
  for (let n = node; n && n !== stop; n = n.parentElement) {
    if (n.hasAttribute('data-ht-text')) continue
    o *= parseFloat(getComputedStyle(n).opacity)
  }
  return o
}

function createHalftone(el, glyphSelector) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'ht-canvas'
  el.appendChild(canvas)
  const mainCtx = canvas.getContext('2d')
  // Offscreen helpers for the text <-> dots morph: `layer` holds the dot field for the
  // frame, `shape` the heading's glyphs in white, `weight` the per-pixel dot weight.
  const layer = document.createElement('canvas'), lctx = layer.getContext('2d')
  const shape = document.createElement('canvas'), sctx = shape.getContext('2d')
  const weight = document.createElement('canvas'), wctx = weight.getContext('2d')
  const textEl = el.querySelector('[data-ht-text]')
  let w = 0, h = 0, dpr = 1, gap = 4, radius = 80
  let px = -1e5, py = -1e5, raf = 0, visible = true, awake = false, inside = false, shown = false
  let ring = { x: 0, y: 0, t: -1 }
  let dots = new Float32Array(0) // x, y, vx, vy, hx, hy, r, inkR, inkG, inkB, warmIdx, glyph
  let count = 0
  let glyphs = [], alpha = new Float32Array(0), alphaDirty = true, alphaUntil = 0, laidOut = false
  const S = 12 // floats per dot
  // Live per-glyph opacity. Only scrolling changes it, but scroll-linked paints (framer's
  // useScroll in About) land on the animation frame *after* the scroll event, so keep
  // re-reading for a short window after each scroll instead of once.
  const readAlpha = () => { for (let i = 0; i < glyphs.length; i++) alpha[i] = opacityChain(glyphs[i], el); alphaDirty = false }

  const layout = () => {
    const box = el.getBoundingClientRect()
    w = Math.max(1, Math.round(box.width + PAD * 2)); h = Math.max(1, Math.round(box.height + PAD * 2))
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.style.left = canvas.style.top = `${-PAD}px`
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
    for (const c of [layer, shape, weight]) { c.width = canvas.width; c.height = canvas.height }
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0); sctx.fillStyle = '#fff'; sctx.textBaseline = 'alphabetic'
    sctx.clearRect(0, 0, w, h)

    // Draw the heading's own glyphs, at their exact on-screen positions, on a 1x mask.
    const mask = document.createElement('canvas'); mask.width = w; mask.height = h
    const m = mask.getContext('2d', { willReadFrequently: true })
    m.textBaseline = 'alphabetic'
    let fontPx = 0
    glyphs = []; const rects = []
    for (const g of el.querySelectorAll(glyphSelector)) {
      const text = g.textContent; if (!text.trim()) continue
      const r = g.getBoundingClientRect(), cs = getComputedStyle(g)
      m.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      m.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
      const t = m.measureText(text)
      const A = t.fontBoundingBoxAscent, D = t.fontBoundingBoxDescent
      const baseline = r.top - box.top + PAD + (r.height - (A + D)) / 2 + A
      // full-strength ink; the glyph's live opacity is applied per frame in draw()
      const [cr, cg, cb] = cs.color.match(/\d+(\.\d+)?/g).map(Number)
      m.fillStyle = `rgb(${cr},${cg},${cb})`
      m.fillText(text, r.left - box.left + PAD, baseline)
      sctx.font = m.font; sctx.letterSpacing = m.letterSpacing; sctx.fillText(text, r.left - box.left + PAD, baseline)
      glyphs.push(g); rects.push(r.left - box.left + PAD, r.top - box.top + PAD, r.right - box.left + PAD, r.bottom - box.top + PAD)
      fontPx = Math.max(fontPx, parseFloat(cs.fontSize))
    }
    // Keep only fully solid glyph pixels in `shape`: at mix 0 dots then sit only where the
    // text is opaque (same colour, no visible change) and never on anti-aliased edges,
    // where two semi-transparent layers would add up brighter than the text.
    const sd = sctx.getImageData(0, 0, shape.width, shape.height), sa = sd.data
    for (let i = 3; i < sa.length; i += 4) sa[i] = sa[i] > 250 ? 255 : 0
    sctx.putImageData(sd, 0, 0)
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
      // which glyph this dot belongs to (nearest box), so it follows that glyph's opacity
      let gi = 0, best = 1e9
      for (let k = 0; k < rects.length; k += 4) {
        const dx = Math.max(rects[k] - hx, 0, hx - rects[k + 2]), dy = Math.max(rects[k + 1] - hy, 0, hy - rects[k + 3])
        const d = dx + dy; if (d < best) { best = d; gi = k / 4; if (!d) break }
      }
      tmp.push(hx, hy, 0, 0, hx, hy, hwfRadius(cov, gap), ir, ig, ib, gold ? 1 : 0, gi)
    }
    dots = new Float32Array(tmp); count = tmp.length / S
    alpha = new Float32Array(glyphs.length); alphaDirty = true; laidOut = true
  }

  // Text <-> dots morph, one clock for both layers (no CSS timing to drift against):
  //   text opacity = 1 - mix, set here each frame on [data-ht-text] (below the canvas)
  //   dot weight   = mix + (1 - mix) * glyphCoverage   (per pixel, via `weight`)
  // At mix 0 the dots are clipped to the glyphs and sit on solid text of the same
  // colour, so showing the canvas changes nothing; at mix 1 it is the pure dot field.
  // Every pixel moves linearly between the two, so the heading never dips to grey or
  // flashes brighter on enter/leave.
  let mix = 0, mixFrom = 0, mixTo = 0, mixT0 = 0, settled = true
  const fadeTo = (target) => { if (mixTo === target) return; mixFrom = mix; mixTo = target; mixT0 = performance.now() }
  const draw = (now) => {
    mix = mixFrom + (mixTo - mixFrom) * easeOut(Math.min(1, Math.max(0, (now - mixT0) / MIX_MS)))
    if (textEl) textEl.style.opacity = mix > 0 ? (1 - mix).toFixed(3) : ''
    const morph = mix < 1
    const ctx = morph ? lctx : mainCtx
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const ringAge = ring.t < 0 ? 1e9 : now - ring.t, ringR = ringAge * 0.9
    let moving = false
    const glow = []
    if (alphaDirty || now < alphaUntil) readAlpha()
    for (let i = 0; i < count; i++) {
      const j = i * S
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
      // premultiply by the glyph's live opacity: on the black page, darker = dimmer
      const a = alpha[dots[j + 11]]
      const ir = dots[j + 7] * a, ig = dots[j + 8] * a, ib = dots[j + 9] * a
      ctx.fillStyle = k > 0.02
        ? `rgb(${Math.round(ir + (warm[0] - ir) * k)},${Math.round(ig + (warm[1] - ig) * k)},${Math.round(ib + (warm[2] - ib) * k)})`
        : `rgb(${ir | 0},${ig | 0},${ib | 0})`
      ctx.beginPath(); ctx.arc(x, y, dots[j + 6], 0, 6.2832); ctx.fill()
      if (k > 0.02) glow.push(x, y, dots[j + 6], k * a, dots[j + 10])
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
    if (morph) {
      wctx.setTransform(1, 0, 0, 1, 0, 0); wctx.clearRect(0, 0, weight.width, weight.height)
      wctx.globalAlpha = 1; wctx.drawImage(shape, 0, 0)
      wctx.globalAlpha = mix; wctx.fillRect(0, 0, weight.width, weight.height) // a = mix + (1 - mix) * coverage
      lctx.setTransform(1, 0, 0, 1, 0, 0)
      lctx.globalCompositeOperation = 'destination-in'; lctx.drawImage(weight, 0, 0); lctx.globalCompositeOperation = 'source-over'
      mainCtx.setTransform(1, 0, 0, 1, 0, 0); mainCtx.clearRect(0, 0, canvas.width, canvas.height); mainCtx.drawImage(layer, 0, 0)
    }
    settled = !(moving || ringAge < 900)
    awake = !settled || px > -1e4 || mix !== mixTo || now < alphaUntil
  }

  // Show = canvas on at once (ht-live; at mix 0 it looks exactly like the text) and morph
  // to the dots. Hide = once the dots are home, morph back and drop the canvas at mix 0.
  const show = (on) => {
    shown = on
    // The scroll listener lives exactly as long as the canvas is on screen: scroll-driven
    // opacity must keep reaching the dots even after a scroll ends the hover.
    if (on) { el.classList.add('ht-live'); addEventListener('scroll', onScroll, { passive: true }) }
    fadeTo(on ? 1 : 0)
  }
  // Back to the plain DOM heading (only ever called at mix 0, where it looks identical).
  const finish = () => {
    if (textEl) textEl.style.opacity = ''
    el.classList.remove('ht-live')
    removeEventListener('scroll', onScroll)
    mainCtx.setTransform(1, 0, 0, 1, 0, 0); mainCtx.clearRect(0, 0, canvas.width, canvas.height)
  }
  const loop = (now) => {
    raf = 0
    if (!visible) { if (!inside) settle(); return }
    draw(now)
    // pointer gone and every dot home: morph back to the solid text
    if (!inside && shown && settled) { show(false); awake = true }
    if (!shown && mix === 0) { finish(); return }
    if (awake) raf = requestAnimationFrame(loop)
  }
  const wake = () => { awake = true; if (!raf && visible) raf = requestAnimationFrame(loop) }
  const toLocal = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  // A rise heading is ready once every character has landed (RiseText adds .is-done).
  const ready = () => !el.classList.contains('rise') || el.classList.contains('is-done')
  // While hovered, scrolling (a) changes scroll-driven opacity, so re-read it, (b) moves
  // the heading under a resting cursor, so re-aim the push at where the cursor now is,
  // and (c) if that carries the heading out from under the cursor, end the hover right
  // away (the browser's pointerleave comes late) and let the dots spring home.
  let cx = -1e5, cy = -1e5
  const onScroll = () => {
    alphaDirty = true; alphaUntil = performance.now() + 250
    const b = el.getBoundingClientRect()
    if (cx < b.left || cx > b.right || cy < b.top || cy > b.bottom) ctrl.leave()
    else { const p = toLocal({ clientX: cx, clientY: cy }); px = p[0]; py = p[1]; wake() }
  }
  // Off-screen: stop drawing and return to the solid heading.
  const settle = () => {
    cancelAnimationFrame(raf); raf = 0; awake = false
    shown = false; mix = mixFrom = mixTo = 0; finish()
  }
  let warmTimer = 0, warmIO = null
  const warm = () => {
    clearTimeout(warmTimer)
    if (laidOut || shown) return
    if (!ready() || document.fonts?.status === 'loading') { warmTimer = setTimeout(warm, 300); return }
    const run = () => { if (!laidOut && !shown) layout() }
    if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 500 }); else setTimeout(run, 1)
  }
  const io = new IntersectionObserver(([e]) => { visible = e ? e.isIntersecting : true; if (visible && awake) wake() })
  io.observe(el)

  const ctrl = {
    enter(e) {
      inside = true
      ctrl.move(e)
    },
    move(e) {
      cx = e.clientX; cy = e.clientY
      // A real pointer move on the heading means the pointer is over it, even if a scroll
      // ended the hover before the browser sent a fresh pointerenter.
      if (e.movementX || e.movementY) inside = true
      if (!inside) return
      if (!shown) {
        // Arm only on a real hover of a fully revealed heading: a snapshot taken while
        // the rise reveal is still running samples half-faded glyphs (grey/missing
        // dots), and a heading scrolled under a resting cursor (pinned Process
        // section) is not a hover - Chrome's post-scroll pointer events carry no movement.
        if (!inside || !ready() || (e.movementX === 0 && e.movementY === 0)) return
        if (!laidOut) layout()
        alphaDirty = true; show(true); draw(performance.now())
      }
      const p = toLocal(e); px = p[0]; py = p[1]; wake()
    },
    leave() { inside = false; px = -1e5; py = -1e5; wake() },
    down(e) {
      if (e.target.closest?.('a,button')) return
      const p = toLocal(e); ring = { x: p[0], y: p[1], t: performance.now() }; wake()
    },
    // Glyph positions are relative to the heading, so the layout survives scrolling and
    // is reused on the next hover (no sampling work at hover time); only a resize redoes it.
    relayout() { laidOut = false; if (shown) { layout(); wake() } else ctrl.prewarm() },
    // Sample the dot field ahead of time (idle, once the heading has landed and fonts are
    // in), so the first hover does no sampling work and responds on the very next frame.
    // Waits until the heading is near the viewport, so headings further down cost nothing.
    prewarm() {
      if (laidOut || warmIO) return
      warmIO = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { warmIO.disconnect(); warmIO = null; warm() } }, { rootMargin: '400px 0px' })
      warmIO.observe(el)
    },
    destroy() { cancelAnimationFrame(raf); clearTimeout(warmTimer); warmIO?.disconnect(); io.disconnect(); removeEventListener('scroll', onScroll); canvas.remove(); finish() },
  }
  return ctrl
}

const noop = () => {}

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
  // Ref callback for the heading: creates the effect up front so the dot field can be
  // sampled while idle instead of on the first hover. Merge it with the element's own ref.
  const ref = useCallback((el) => { if (el && active) get(el).prewarm() }, [active]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!active) return { active: false, ref: noop, props: {} }
  return { active: true, ref, props: { onPointerEnter, onPointerMove, onPointerLeave, onPointerDown } }
}
