import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), touchMultiplier: 1.2 })
    window.__lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis.destroy(); window.__lenis = null }
  }, [])
}

export function scrollToId(id, opts = {}) {
  const el = document.getElementById(id.replace(/^#/, ''))
  if (!el) return
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: id === 'top' ? 0 : -24, ...opts })
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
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
