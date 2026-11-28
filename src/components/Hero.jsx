import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { heroCopy, site } from '../data/site.js'
import { scrollToHash } from '../hooks.js'
import TimelineBackdrop from './TimelineBackdrop.jsx'

export default function Hero() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-line > span', { yPercent: 115, rotate: 3, duration: 1.3, ease: 'expo.out', stagger: 0.14, delay: 0.15 })
      // gentle parallax of the backdrop while scrolling
      gsap.to('.hero-bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])

  const fade = (d) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.16, 1, 0.3, 1] } })

  return (
    <section id="top" ref={root} className="grain relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20">
      <div className="hero-bg absolute inset-0">
        {site.heroVideo ? (
          <>
            <video className="absolute inset-0 h-full w-full object-cover opacity-45" src={site.heroVideo} poster={site.heroPoster || undefined} autoPlay muted loop playsInline preload="metadata" />
            <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 via-ink-950/30 to-ink-950" />
          </>
        ) : <TimelineBackdrop />}
      </div>

      <div className="container-x relative z-10">
        {site.availability && (
          <motion.div {...fade(0.1)} className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
            <span className="text-xs text-white/70">{site.availability}</span>
          </motion.div>
        )}
        <motion.p {...fade(0.2)} className="eyebrow mb-6">{heroCopy.eyebrow}</motion.p>

        <h1 className="h-display text-[clamp(3.4rem,10.5vw,10rem)]">
          {heroCopy.headline.map((line, i) => (
            <span key={i} className="hero-line block overflow-hidden pb-[0.08em]">
              <span className={`block ${i === heroCopy.italicWordIndex ? 'italic text-accent' : ''}`}>{line}</span>
            </span>
          ))}
        </h1>

        <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <motion.p {...fade(0.9)} className="max-w-xl text-lg leading-relaxed text-white/65 sm:text-xl">{heroCopy.description}</motion.p>
          <motion.div {...fade(1.05)} className="flex flex-wrap gap-3">
            <a href="#work" onClick={(e) => { e.preventDefault(); scrollToHash('#work') }} className="btn btn-primary">View my work
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14m0 0l-6-6m6 6l6-6" /></svg>
            </a>
            <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToHash('#contact') }} className="btn btn-ghost">Contact me</a>
          </motion.div>
        </div>
      </div>

      <motion.div {...fade(1.6)} className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/40 md:flex">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em]">Scroll</span>
        <span className="h-10 w-px bg-gradient-to-b from-white/50 to-transparent" />
      </motion.div>
    </section>
  )
}
