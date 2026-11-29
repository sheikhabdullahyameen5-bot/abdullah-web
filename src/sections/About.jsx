import { useEffect, useRef } from 'react'
import { useScroll } from 'framer-motion'
import { about } from '../data/about.js'
import { prefersReducedMotion } from '../lib/scroll.js'
import Reveal from '../components/ui/Reveal.jsx'
import SpotlightCard from '../components/ui/SpotlightCard.jsx'
import Aurora from '../components/bg/Aurora.jsx'
import { useHalftone } from '../lib/halftone.js'

/** About — a statement that lights up word by word as you scroll, then principles. */
export default function About() {
  const ref = useRef(null)
  const statement = useRef(null)
  // Same timing as the previous scrubbed stagger: each word fades 0.15 → 1 over
  // 0.5 units, starting 0.08 units after the previous one, between
  // "statement top at 80% of viewport" and "statement bottom at 45%".
  const { scrollYProgress } = useScroll({ target: statement, offset: ['start 0.8', 'end 0.45'] })
  useEffect(() => {
    if (prefersReducedMotion()) return
    const words = statement.current.querySelectorAll('.about-word')
    const total = 0.5 + (words.length - 1) * 0.08
    let last = -1
    const paint = (p) => {
      const t = Math.max(0, Math.min(1, p)) * total
      if (t === last) return
      last = t
      words.forEach((w, i) => { w.style.opacity = (0.15 + 0.85 * Math.max(0, Math.min(1, (t - i * 0.08) / 0.5))).toFixed(3) })
    }
    paint(scrollYProgress.get())
    return scrollYProgress.on('change', paint)
  }, [scrollYProgress])

  const ht = useHalftone(true)
  const words = about.statement.split(' ')
  const accentWords = new Set(about.accent.join(' ').split(' '))

  return (
    <section id="about" ref={ref} className="section isolate overflow-hidden">
      <Aurora className="edge-fade -z-10" />
      <div className="shell">
        <Reveal type="fade"><p className="eyebrow mb-10">{about.eyebrow}</p></Reveal>
        <p ref={statement} className={`about-statement font-display text-[clamp(2rem,4.8vw,4.5rem)] font-medium leading-[1.05] tracking-tight ${ht.active ? 'ht' : ''}`} {...ht.props}>
          {ht.active && <span ref={ht.halo} className="ht-halo" aria-hidden="true" />}
          {words.map((w, i) => (
            <span key={i} className={`about-word inline-block pr-[0.25em] ${accentWords.has(w) ? 'accent' : ''}`}>{w}</span>
          ))}
          {ht.armed && (
            <span ref={ht.layer} className="ht-layer block" aria-hidden="true">
              {words.map((w, i) => <span key={i} className={`inline-block pr-[0.25em] ${accentWords.has(w) ? 'accent' : ''}`}>{w}</span>)}
            </span>
          )}
        </p>

        <div className="mt-24 grid gap-14 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            {about.portrait && (
              <Reveal type="clip"><img src={about.portrait} alt={`Portrait of ${about.statement ? 'the founder' : ''}`} loading="lazy" className="mb-4 aspect-[4/5] w-full max-w-sm rounded-[28px] object-cover" /></Reveal>
            )}
            {about.paragraphs.map((p, i) => <Reveal key={i} delay={i * 0.1}><p className="text-lg leading-relaxed text-white/60">{p}</p></Reveal>)}
            {about.tools.length > 0 && (
              <Reveal className="flex flex-wrap gap-2 pt-2">{about.tools.map((t) => <span key={t} className="chip">{t}</span>)}</Reveal>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {about.principles.map((p, i) => (
              <Reveal key={p.title} type="scale" delay={i * 0.08} className={i % 2 ? 'sm:translate-y-10' : ''}>
                <SpotlightCard className="h-full p-7">
                  <span className="font-mono text-xs text-gold">0{i + 1}</span>
                  <h3 className="mt-8 font-display text-2xl font-semibold tracking-tight">{p.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/55">{p.text}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
