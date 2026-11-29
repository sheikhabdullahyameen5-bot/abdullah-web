import { useEffect, useRef } from 'react'
import { about } from '../data/about.js'
import { gsap, prefersReducedMotion } from '../lib/scroll.js'
import Reveal from '../components/ui/Reveal.jsx'
import SpotlightCard from '../components/ui/SpotlightCard.jsx'
import Aurora from '../components/bg/Aurora.jsx'
import { useFinePointer } from '../lib/hooks.js'

/** About — a statement that lights up word by word as you scroll, then principles. */
export default function About() {
  const ref = useRef(null)
  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.about-word', { opacity: 0.15 }, { opacity: 1, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: '.about-statement', start: 'top 80%', end: 'bottom 45%', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [])

  const fine = useFinePointer()
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--hx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--hy', `${e.clientY - r.top}px`)
  }
  const words = about.statement.split(' ')
  const accentWords = new Set(about.accent.join(' ').split(' '))

  return (
    <section id="about" ref={ref} className="section isolate overflow-hidden">
      <Aurora className="edge-fade -z-10" />
      <div className="shell">
        <Reveal type="fade"><p className="eyebrow mb-10">{about.eyebrow}</p></Reveal>
        <p className={`about-statement font-display text-[clamp(2rem,4.8vw,4.5rem)] font-medium leading-[1.05] tracking-tight ${fine ? 'ht' : ''}`} onPointerMove={fine ? onMove : undefined}>
          {words.map((w, i) => (
            <span key={i} className={`about-word inline-block pr-[0.25em] ${accentWords.has(w) ? 'accent' : ''}`}>{w}</span>
          ))}
          {fine && (
            <span className="ht-layer block" aria-hidden="true">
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
