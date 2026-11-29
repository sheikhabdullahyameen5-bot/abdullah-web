import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { hero, site, audiences } from '../data/site.js'
import { scrollToHash } from '../hooks.js'
import TimelineBackdrop from './TimelineBackdrop.jsx'
import CtaButton from './CtaButton.jsx'

export default function Hero() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-line > span', { yPercent: 115, rotate: 3, duration: 1.3, ease: 'expo.out', stagger: 0.14, delay: 0.15 })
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
        <motion.p {...fade(0.2)} className="eyebrow mb-6">{hero.eyebrow}</motion.p>

        <h1 className="h-display text-[clamp(3rem,9.2vw,8.75rem)]">
          {hero.headline.map((line, i) => (
            <span key={i} className="hero-line block overflow-hidden pb-[0.08em]">
              <span className={`block ${hero.accentLines.includes(i) ? 'italic text-accent' : ''}`}>{line}</span>
            </span>
          ))}
        </h1>

        <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div>
            <motion.p {...fade(0.9)} className="max-w-xl text-lg leading-relaxed text-white/65 sm:text-xl">{hero.description}</motion.p>
            <motion.div {...fade(1.0)} className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {[audiences.saas, audiences.performance].map((a) => (
                <a key={a.id} href={`#${a.id}`} onClick={(e) => { e.preventDefault(); scrollToHash(`#${a.id}`) }}
                  className="group inline-flex items-center gap-2 text-white/55 transition hover:text-bone">
                  <span className="h-px w-5 bg-accent transition-all group-hover:w-8" />{a.cardTitle}
                </a>
              ))}
            </motion.div>
          </div>
          <motion.div {...fade(1.1)} className="flex flex-wrap gap-3">
            <CtaButton cta={hero.primaryCta} />
            <CtaButton cta={hero.secondaryCta} variant="ghost" arrow={false} />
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
