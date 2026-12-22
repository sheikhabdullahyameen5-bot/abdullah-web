import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { frame, cancelFrame } from 'framer-motion'

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Lenis smooth scrolling, driven by Framer Motion's frame loop so every
 * scroll-linked animation on the page updates in the same single rAF pass.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), touchMultiplier: 1.2 })
    window.__lenis = lenis
    // Run Lenis only while a smooth scroll is in progress: when the page is
    // still, no frames are requested at all. Any input or programmatic scroll
    // wakes it on the very next frame.
    let running = false, idleFrames = 0
    const tick = ({ timestamp }) => {
      lenis.raf(timestamp)
      if (lenis.isScrolling === 'smooth') idleFrames = 0
      else if (++idleFrames > 12) { running = false; cancelFrame(tick) }
    }
    const wake = () => { idleFrames = 0; if (!running) { running = true; frame.update(tick, true) } }
    const scrollTo = lenis.scrollTo.bind(lenis)
    lenis.scrollTo = (...args) => { wake(); return scrollTo(...args) }
    const events = ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown']
    events.forEach((e) => window.addEventListener(e, wake, { passive: true, capture: true }))
    wake()
    return () => {
      cancelFrame(tick); events.forEach((e) => window.removeEventListener(e, wake, { capture: true }))
      lenis.destroy(); window.__lenis = null
    }
  }, [])
}

export function scrollToId(id, opts = {}) {
  const el = document.getElementById(id.replace(/^#/, ''))
  if (!el) return
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: id === 'top' ? 0 : -24, ...opts })
  else el.scrollIntoView({ behavior: opts.immediate || prefersReducedMotion() ? 'auto' : 'smooth' })
}

/**
 * Deep links such as /#testimonials: the sections are rendered by the app, so the
 * browser's own jump on load finds nothing. Jump to the section once it exists,
 * then re-align after fonts load and the opening intro ends (layout can still
 * settle), and stop as soon as the visitor scrolls on their own.
 */
export function useHashLanding(ready) {
  const land = useRef(null)
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id || id === 'top' || !document.getElementById(id)) return
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    let user = false
    const stop = () => { user = true }
    const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true, capture: true, once: true }))
    const align = () => { if (!user && window.location.hash.slice(1) === id) scrollToId(id, { immediate: true }) }
    align()
    const raf = requestAnimationFrame(align)
    document.fonts?.ready.then(align)
    land.current = { align, done: () => evs.forEach((e) => window.removeEventListener(e, stop, { capture: true })) }
    return () => { cancelAnimationFrame(raf); land.current?.done(); land.current = null }
  }, [])
  useEffect(() => {
    if (!ready || !land.current) return
    const { align, done } = land.current
    const ts = [50, 400, 1400].map((ms) => setTimeout(align, ms))
    const end = setTimeout(done, 1500)
    return () => { ts.forEach(clearTimeout); clearTimeout(end) }
  }, [ready])
}

/** Scroll to the inquiry form and pre-select fields. */
export function openContact(prefill = {}) {
  window.dispatchEvent(new CustomEvent('contact:prefill', { detail: prefill }))
  scrollToId('contact')
}

/** Run a CTA object: { href: '#work' } scrolls, otherwise opens the form with prefill. */
export function runCta(cta) {
  if (!cta) return
  if (cta.href) return scrollToId(cta.href)
  openContact({ projectType: cta.projectType, engagement: cta.engagement })
}
